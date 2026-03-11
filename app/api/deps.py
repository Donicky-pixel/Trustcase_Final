from fastapi import Request, HTTPException
from urllib.error import HTTPError
from functools import lru_cache
import logging

# 取得 Supabase client (統一從 database.py)
<<<<<<< HEAD
from core.database import get_supabase, get_supabase_admin
=======
from core.database import get_supabase
>>>>>>> origin/trustcase_dev_v2
from supabase import Client

logger = logging.getLogger(__name__)


def get_db():
    return get_supabase()


<<<<<<< HEAD
def get_admin_db():
    """取得 admin client（service_role key），供需要繞過 RLS 的後端寫入使用"""
    return get_supabase_admin()


=======
>>>>>>> origin/trustcase_dev_v2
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
