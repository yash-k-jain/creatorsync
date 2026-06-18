from pydantic import BaseModel, EmailStr
from typing import Optional

class BrandSignupRequest(BaseModel):
    # name: str                       
    email: EmailStr
    password: str
    company_name: str
    # industry: str                   
    # website: Optional[str] = None

# --- Creator signup fields ---
class CreatorSignupRequest(BaseModel):
    name: str
    email: EmailStr
    password: str
    # platform: str                   
    # niche: str                      
    # followers: int
    # engagement_rate: float  
    # location: str           
    # content_style: list[str]
    # avg_price_per_post: Optional[int] = None

# --- Shared login ---
class LoginRequest(BaseModel):
    email: EmailStr
    password: str
    role: str