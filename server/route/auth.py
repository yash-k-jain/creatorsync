from datetime import datetime, timezone
import os

from fastapi import APIRouter, Depends, HTTPException, Response

from config.database import users_collection, brands_collection, creators_collection
from schema import BrandSignupRequest, LoginRequest, CreatorSignupRequest
from helper import (
    set_auth_cookie,
    get_current_user,
    verify_password,
    create_jwt,
    hash_password,
)

router = APIRouter(prefix="/api/auth")

COOKIE_NAME = os.getenv("COOKIE_NAME")


@router.post("/brand/signup", status_code=201)
def brand_signup(body: BrandSignupRequest, response: Response):
    if users_collection.find_one({"email": body.email}):
        raise HTTPException(status_code=409, detail="Email already registered")

    # Create base user
    user_doc = {
        "name": body.company_name,
        "email": body.email,
        "password": hash_password(body.password),
        "role": "brand",
        "created_at": datetime.now(timezone.utc),
    }
    user_id = str(users_collection.insert_one(user_doc).inserted_id)

    # Create brand profile
    # brand_doc = {
    #     "user_id": user_id,
    #     "company_name": body.company_name,
    #     "industry": body.industry if body.industry else "",
    #     "website": body.website if body.website else "",
    #     "campaigns": [],  # will hold campaign IDs later
    #     "created_at": datetime.now(timezone.utc),
    # }
    # brands_collection.insert_one(brand_doc)

    token = create_jwt(user_id, body.email, "brand")
    set_auth_cookie(response, token)

    return {
        "success": True,
        "user": {
            "id": user_id,
            "name": body.company_name,
            "email": body.email,
            "role": "brand",
            # "company_name": body.company_name,
            # "industry": body.industry,
        },
    }


@router.post("/brand/login")
def brand_login(body: LoginRequest, response: Response):
    if body.role != "brand":
        raise HTTPException(
            status_code=400, detail="Use /api/auth/creator/login for creator accounts"
        )

    user = users_collection.find_one({"email": body.email, "role": "brand"})
    if not user or not verify_password(body.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    user_id = str(user["_id"])
    brand = brands_collection.find_one({"user_id": user_id})

    token = create_jwt(user_id, user["email"], "brand")
    set_auth_cookie(response, token)

    return {
        "success": True,
        "user": {
            "id": user_id,
            "name": user["name"],
            "email": user["email"],
            "role": "brand",
            "company_name": brand["company_name"] if brand else None,
            "industry": brand["industry"] if brand else None,
        },
    }


# ─── Creator Routes ───────────────────────────────────────────────────────────


@router.post("/creator/signup", status_code=201)
def creator_signup(body: CreatorSignupRequest, response: Response):
    if users_collection.find_one({"email": body.email}):
        raise HTTPException(status_code=409, detail="Email already registered")

    # Create base user
    user_doc = {
        "name": body.name,
        "email": body.email,
        "password": hash_password(body.password),
        "role": "creator",
        "created_at": datetime.now(timezone.utc),
    }
    user_id = str(users_collection.insert_one(user_doc).inserted_id)

    # # Create creator profile
    # creator_doc = {
    #     "user_id": user_id,
    #     "platform": body.platform if body.platform else "",
    #     "niche": body.niche if body.platform else "",
    #     "followers": body.followers if body.platform else 0,
    #     "engagement_rate": body.engagement_rate if body.platform else 0,
    #     "location": body.location if body.platform else "",
    #     "content_style": body.content_style if body.platform else [],
    #     "avg_price_per_post": body.avg_price_per_post if body.platform else 0,
    #     "past_brand_collabs": [],
    #     "reliability_score": 50,  # default starting score
    #     "profile_complete": False,
    #     "created_at": datetime.now(timezone.utc),
    # }
    # creators_collection.insert_one(creator_doc)

    token = create_jwt(user_id, body.email, "creator")
    set_auth_cookie(response, token)

    return {
        "success": True,
        "user": {
            "id": user_id,
            "name": body.name,
            "email": body.email,
            "role": "creator",
            # "platform": body.platform,
            # "niche": body.niche,
            # "followers": body.followers,
        },
    }


@router.post("/creator/login")
def creator_login(body: LoginRequest, response: Response):
    if body.role != "creator":
        raise HTTPException(
            status_code=400, detail="Use /api/auth/brand/login for brand accounts"
        )

    user = users_collection.find_one({"email": body.email, "role": "creator"})
    if not user or not verify_password(body.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    user_id = str(user["_id"])
    creator = creators_collection.find_one({"user_id": user_id})

    token = create_jwt(user_id, user["email"], "creator")
    set_auth_cookie(response, token)

    return {
        "success": True,
        "user": {
            "id": user_id,
            "name": user["name"],
            "email": user["email"],
            "role": "creator",
            "platform": creator["platform"] if creator else None,
            "niche": creator["niche"] if creator else None,
            "followers": creator["followers"] if creator else None,
        },
    }


# ─── Shared Routes ────────────────────────────────────────────────────────────


@router.post("/logout")
def logout(response: Response):
    response.delete_cookie(key=COOKIE_NAME, path="/")
    return {"message": "Logged out successfully"}


@router.get("/me")
def get_me(current_user: dict = Depends(get_current_user)):
    """Returns logged-in user info + their full profile based on role."""
    user_id = current_user["sub"]
    role = current_user["role"]

    if role == "brand":
        profile = brands_collection.find_one(
            {"user_id": user_id}, {"_id": 0, "user_id": 0}
        )
    else:
        profile = creators_collection.find_one(
            {"user_id": user_id}, {"_id": 0, "user_id": 0}
        )

    return {
        "id": user_id,
        "email": current_user["email"],
        "role": role,
        "profile": profile or {},
    }
