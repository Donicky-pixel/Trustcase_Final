"""
設定服務層 (Settings Service)
業務邏輯：服務設定、通知設定、隱私設定的 CRUD 操作
"""
from supabase import Client

# ── 服務設定 ───────────────────────────────────────────────

async def get_service_settings(supabase: Client, actual_id: str) -> dict:
    """查詢服務設定，若無則回傳 None"""
    result = (
        supabase.table("service_settings")
        .select("*")
        .eq("user_id", actual_id)
        .maybe_single()
        .execute()
    )
    if not result.data:
        return {"message": "尚未設定服務資訊", "data": None}
    return result.data


async def update_service_settings(supabase: Client, actual_id: str, update_data: dict) -> dict:
    """更新或建立服務設定"""
    update_data["user_id"] = actual_id
    result = supabase.table("service_settings").upsert(update_data, on_conflict="user_id").execute()
    return {"status": "服務資訊已更新", "data": result.data}


# ── 通知設定 ───────────────────────────────────────────────

async def get_notification_settings(supabase: Client, actual_id: str) -> dict:
    """查詢通知設定，若無則回傳預設值"""
    result = (
        supabase.table("notification_settings")
        .select("*")
        .eq("user_id", actual_id)
        .maybe_single()
        .execute()
    )
    if not result.data:
        return {
            "user_id": actual_id,
            "email_new_message": True,
            "email_new_bid": True,
            "email_payment": True,
            "email_daily_digest": False,
            "desktop_notifications": True,
            "sound_enabled": True,
        }
    return result.data


async def update_notification_settings(supabase: Client, actual_id: str, update_data: dict) -> dict:
    """更新或建立通知設定"""
    update_data["user_id"] = actual_id
    result = supabase.table("notification_settings").upsert(update_data, on_conflict="user_id").execute()
    return {"status": "通知設定已儲存", "data": result.data}


# ── 隱私設定 ───────────────────────────────────────────────

async def get_privacy_settings(supabase: Client, actual_id: str) -> dict:
    """查詢隱私設定，若無則回傳預設值（預設不公開至人才庫）"""
    result = (
        supabase.table("privacy_settings")
        .select("*")
        .eq("user_id", actual_id)
        .maybe_single()
        .execute()
    )
    if not result.data:
        return {
            "user_id": actual_id,
            "profile_visibility": "public",
            "contact_visibility": "clients_only",
            "allow_search_indexing": False,
            "show_in_leaderboard": True,
            "show_in_talent_pool": False,
        }
    return result.data


async def update_privacy_settings(supabase: Client, actual_id: str, update_data: dict) -> dict:
    """更新或建立隱私設定"""
    update_data["user_id"] = actual_id
    result = supabase.table("privacy_settings").upsert(update_data, on_conflict="user_id").execute()
    return {"status": "隱私設定已儲存", "data": result.data}
