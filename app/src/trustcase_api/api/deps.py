from fastapi import Request, HTTPException
from urllib.error import HTTPError
from functools import lru_cache
import logging

# 取得 Supabase client
from src.trustcase_api.core.db import get_supabase
from supabase import Client

logger = logging.getLogger(__name__)

# 此處可加入其他共用相依函式，例如針對特定驗證
def get_db():
    return get_supabase()

async def resolve_user_id(user_id: str, supabase: Client) -> str:
    """如果傳入的是 Clerk ID (通常以 user_ 開頭)，則轉換為系統內部的 UUID"""
    if user_id.startswith("user_"):
        try:
            result = supabase.table("users").select("id").eq("clerk_user_id", user_id).maybe_single().execute()
            if result.data and "id" in result.data:
                return result.data["id"]
        except Exception as e:
            logger.error(f"Failed to resolve Clerk ID {user_id}: {e}")
    return user_id
