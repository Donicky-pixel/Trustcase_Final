"""
Services package - 業務邏輯層
所有對 Supabase 的資料庫操作都應在此層執行
"""
from services import (
    talent_service,
    user_service,
    settings_service,
    portfolio_service,
    skill_service,
    community_service,
    upload_service,
    milestone_service,
)

__all__ = [
    "talent_service",
    "user_service",
    "settings_service",
    "portfolio_service",
    "skill_service",
    "community_service",
    "upload_service",
    "milestone_service",
]
