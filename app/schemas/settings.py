from enum import Enum
from pydantic import BaseModel
from typing import Optional

# 服務設定相關
class ExperienceLevel(str, Enum):
    LESS_THAN_1 = "less_than_1"
    FROM_1_TO_3 = "1_to_3"
    FROM_3_TO_5 = "3_to_5"
    OVER_5 = "over_5"

class ServiceSettingsUpdate(BaseModel):
    availability: Optional[str] = "available"
    hourly_rate_min: Optional[int] = None
    hourly_rate_max: Optional[int] = None
    project_budget_min: Optional[int] = None
    accept_fixed_price: Optional[bool] = True
    accept_hourly: Optional[bool] = True
    accept_long_term: Optional[bool] = False
    experience_level: Optional[ExperienceLevel] = None
    hours_per_week: Optional[str] = "20-30"

# 通知設定相關
class NotificationUpdate(BaseModel):
    email_new_message: Optional[bool] = None
    email_new_bid: Optional[bool] = None
    email_payment: Optional[bool] = None
    email_daily_digest: Optional[bool] = False    
    desktop_notifications: Optional[bool] = None
    sound_enabled: Optional[bool] = None

# 隱私設定相關
class VisibilityEnum(str, Enum):
    PUBLIC = "public"
    PRIVATE = "private"
    CLIENTS_ONLY = "clients_only"
    ON_SHARE = "on_share"
    HIDDEN = "hidden"
    MEMBERS_ONLY = "members_only"

class PrivacyUpdate(BaseModel):
    profile_visibility: Optional[VisibilityEnum] = None
    contact_visibility: Optional[VisibilityEnum] = VisibilityEnum.CLIENTS_ONLY
    allow_search_indexing: Optional[bool] = False
    show_in_leaderboard: Optional[bool] = None     
    show_in_talent_pool: Optional[bool] = None
