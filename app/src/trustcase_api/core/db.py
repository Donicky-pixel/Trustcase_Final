from supabase import create_client, Client
from src.trustcase_api.core.config import settings

# 初始化 Supabase Client
supabase: Client = create_client(
    supabase_url=settings.SUPABASE_URL,
    supabase_key=settings.SUPABASE_KEY
)

def get_supabase() -> Client:
    """獲取 Supabase 客戶端"""
    return supabase
