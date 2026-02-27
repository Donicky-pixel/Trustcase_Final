from fastapi import Request, HTTPException
from urllib.error import HTTPError
from functools import lru_cache

# 取得 Supabase client
from src.trustcase_api.core.db import get_supabase

# 此處可加入其他共用相依函式，例如針對特定驗證
def get_db():
    return get_supabase()
