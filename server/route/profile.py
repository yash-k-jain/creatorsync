from datetime import datetime, timezone
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, HttpUrl, Field

from config.database import users_collection, brands_collection, creators_collection
from helper import get_current_user

router = APIRouter(prefix="/api/profile")


# ─── Schemas ─────────────────────────────────────────────────────────────────

class Campaign(BaseModel):
    goal: str                          # e.g. "brand awareness", "product launch"
    budget: float
    platforms: list[str]               # e.g. ["instagram", "youtube"]
    target_age_group: str              # e.g. "18-24"
    target_location: str               # e.g. "India", "Mumbai"
    description: str

class BrandProfileRequest(BaseModel):
    industry: str
    website: Optional[str] = None
    campaigns: Optional[list[Campaign]] = []

class AudienceDemographics(BaseModel):
    age_group: str                     # e.g. "18-34"
    location: str                      # e.g. "India"

class CreatorProfileRequest(BaseModel):
    location: str
    platforms: list[str]               # e.g. ["instagram", "youtube"]
    primary_niches: list[str]          # e.g. ["fashion", "lifestyle"]
    audience_demographics: AudienceDemographics
    follower_count: int
    engagement_rate: float             # percentage e.g. 4.5
    past_collaborations_count: int
    content_style: list[str]           # e.g. ["reels", "tutorials", "vlogs"]
    bio: Optional[str] = None
    sample_content_links: Optional[list[str]] = []


# ─── Brand Profile ────────────────────────────────────────────────────────────

@router.post("/brand", status_code=201)
def create_brand_profile(
    body: BrandProfileRequest,
    current_user: dict = Depends(get_current_user),
):
    if current_user["role"] != "brand":
        raise HTTPException(status_code=403, detail="Only brand accounts can create a brand profile")

    user_id = current_user["sub"]

    if brands_collection.find_one({"user_id": user_id}):
        raise HTTPException(status_code=409, detail="Brand profile already exists. Use PUT to update.")

    # Pull name from user doc
    user = users_collection.find_one({"_id": user_id})
    company_name = user["name"] if user else ""

    brand_doc = {
        "user_id": user_id,
        "company_name": company_name,
        "industry": body.industry,
        "website": body.website or "",
        "campaigns": [c.model_dump() for c in body.campaigns],
        "created_at": datetime.now(timezone.utc),
        "updated_at": datetime.now(timezone.utc),
    }

    brands_collection.insert_one(brand_doc)

    return {
        "success": True,
        "message": "Brand profile created",
        "profile": {
            "company_name": company_name,
            "industry": body.industry,
            "website": body.website,
            "campaigns": [c.model_dump() for c in body.campaigns],
        },
    }


@router.put("/brand")
def update_brand_profile(
    body: BrandProfileRequest,
    current_user: dict = Depends(get_current_user),
):
    if current_user["role"] != "brand":
        raise HTTPException(status_code=403, detail="Only brand accounts can update a brand profile")

    user_id = current_user["sub"]

    existing = brands_collection.find_one({"user_id": user_id})
    if not existing:
        raise HTTPException(status_code=404, detail="Brand profile not found. Use POST to create one.")

    update_fields = {
        "industry": body.industry,
        "website": body.website or "",
        "campaigns": [c.model_dump() for c in body.campaigns],
        "updated_at": datetime.now(timezone.utc),
    }

    brands_collection.update_one({"user_id": user_id}, {"$set": update_fields})

    return {
        "success": True,
        "message": "Brand profile updated",
        "profile": update_fields,
    }


@router.get("/brand")
def get_brand_profile(current_user: dict = Depends(get_current_user)):
    if current_user["role"] != "brand":
        raise HTTPException(status_code=403, detail="Only brand accounts can access this")

    user_id = current_user["sub"]
    profile = brands_collection.find_one({"user_id": user_id}, {"_id": 0})

    if not profile:
        raise HTTPException(status_code=404, detail="Brand profile not found")

    return {"success": True, "profile": profile}


# ─── Creator Profile ──────────────────────────────────────────────────────────

@router.post("/creator", status_code=201)
def create_creator_profile(
    body: CreatorProfileRequest,
    current_user: dict = Depends(get_current_user),
):
    if current_user["role"] != "creator":
        raise HTTPException(status_code=403, detail="Only creator accounts can create a creator profile")

    user_id = current_user["sub"]

    if creators_collection.find_one({"user_id": user_id}):
        raise HTTPException(status_code=409, detail="Creator profile already exists. Use PUT to update.")

    # Pull name from user doc
    user = users_collection.find_one({"_id": user_id})
    creator_name = user["name"] if user else ""

    creator_doc = {
        "user_id": user_id,
        "name": creator_name,
        "location": body.location,
        "platforms": body.platforms,
        "primary_niches": body.primary_niches,
        "audience_demographics": body.audience_demographics.model_dump(),
        "follower_count": body.follower_count,
        "engagement_rate": body.engagement_rate,
        "past_collaborations_count": body.past_collaborations_count,
        "content_style": body.content_style,
        "bio": body.bio or "",
        "sample_content_links": body.sample_content_links or [],
        "reliability_score": 50,       # default starting score
        "profile_complete": True,
        "created_at": datetime.now(timezone.utc),
        "updated_at": datetime.now(timezone.utc),
    }

    creators_collection.insert_one(creator_doc)

    return {
        "success": True,
        "message": "Creator profile created",
        "profile": {k: v for k, v in creator_doc.items() if k not in ("_id",)},
    }


@router.put("/creator")
def update_creator_profile(
    body: CreatorProfileRequest,
    current_user: dict = Depends(get_current_user),
):
    if current_user["role"] != "creator":
        raise HTTPException(status_code=403, detail="Only creator accounts can update a creator profile")

    user_id = current_user["sub"]

    existing = creators_collection.find_one({"user_id": user_id})
    if not existing:
        raise HTTPException(status_code=404, detail="Creator profile not found. Use POST to create one.")

    update_fields = {
        "location": body.location,
        "platforms": body.platforms,
        "primary_niches": body.primary_niches,
        "audience_demographics": body.audience_demographics.model_dump(),
        "follower_count": body.follower_count,
        "engagement_rate": body.engagement_rate,
        "past_collaborations_count": body.past_collaborations_count,
        "content_style": body.content_style,
        "bio": body.bio or "",
        "sample_content_links": body.sample_content_links or [],
        "profile_complete": True,
        "updated_at": datetime.now(timezone.utc),
    }

    creators_collection.update_one({"user_id": user_id}, {"$set": update_fields})

    return {
        "success": True,
        "message": "Creator profile updated",
        "profile": update_fields,
    }


@router.get("/creator")
def get_creator_profile(current_user: dict = Depends(get_current_user)):
    if current_user["role"] != "creator":
        raise HTTPException(status_code=403, detail="Only creator accounts can access this")

    user_id = current_user["sub"]
    profile = creators_collection.find_one({"user_id": user_id}, {"_id": 0})

    if not profile:
        raise HTTPException(status_code=404, detail="Creator profile not found")

    return {"success": True, "profile": profile}