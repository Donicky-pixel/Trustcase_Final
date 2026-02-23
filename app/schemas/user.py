from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime
from models.user import SystemRole, IdentityType, KycStatus

class UserUpdateFromWebhook(BaseModel):
    email: str
    real_name: Optional[str] = None
    display_name: Optional[str] = None
    avatar_url: Optional[str] = None

class UserCreateFromWebhook(UserUpdateFromWebhook):
    clerk_user_id: str

class UserResponse(BaseModel):
    id: str
    clerk_user_id: str
    email: str
    real_name: Optional[str]
    display_name: Optional[str]
    avatar_url: Optional[str]
    bio: Optional[str]
    system_role: SystemRole
    identity_type: IdentityType
    kyc_status: KycStatus
    is_active: bool
    created_at: datetime
    updated_at: datetime
