from fastapi import APIRouter, HTTPException, Depends
from supabase import Client
from src.trustcase_api.api.deps import get_db
from src.trustcase_api.schemas.settings import ServiceSettingsUpdate, NotificationUpdate, PrivacyUpdate

router = APIRouter()

# --- 服務設定 ---
@router.get("/service/{user_id}")
async def get_service_settings(user_id: str, supabase: Client = Depends(get_db)):
    """
    獲取服務顯示設定
    """
    try:
        result = supabase.table("service_settings") \
            .select("*") \
            .eq("user_id", user_id) \
            .maybe_single() \
            .execute()
        
        if not result.data:
            return {"message": "尚未設定服務資訊", "data": None}
        
        
        print(f"DEBUG - 資料庫回傳: {result.data}") 
    
            
        return result.data
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/service/{user_id}")
async def update_service_settings(user_id: str, settings: ServiceSettingsUpdate, supabase: Client = Depends(get_db)):
    """
    更新服務顯示設定
    """
    try:
        update_data = settings.dict(exclude_unset=True)
        update_data["user_id"] = user_id

        result = supabase.table("service_settings").upsert(
            update_data, on_conflict="user_id"
        ).execute()
        
        return {"status": "服務資訊已更新", "data": result.data}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

# --- 通知設定 ---
@router.get("/notification/{user_id}")
async def get_notification_settings(user_id: str, supabase: Client = Depends(get_db)):
    """
    獲取通知設定
    """
    try:
        result = supabase.table("notification_settings") \
            .select("*") \
            .eq("user_id", user_id) \
            .maybe_single() \
            .execute()
        
        if not result.data:
            return {
                "user_id": user_id,
                "email_new_message": True,
                "email_new_bid": True,
                "email_payment": True,
                "email_daily_digest": False,
                "desktop_notifications": True,
                "sound_enabled": True,
            }
            
        return result.data
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/notification/{user_id}")
async def update_notification_settings(user_id: str, settings: NotificationUpdate, supabase: Client = Depends(get_db)):
    """
    更新通知設定
    """
    try:
        update_data = settings.dict(exclude_unset=True)
        update_data["user_id"] = user_id

        result = supabase.table("notification_settings").upsert(
            update_data, 
            on_conflict="user_id"
        ).execute()
        
        return {"status": "通知設定已儲存", "data": result.data}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

# --- 隱私設定 ---
@router.get("/privacy/{user_id}")
async def get_privacy_settings(user_id: str, supabase: Client = Depends(get_db)):
    """
    獲取隱私設定
    """
    try:
        result = supabase.table("privacy_settings") \
            .select("*") \
            .eq("user_id", user_id) \
            .maybe_single() \
            .execute()
        
        if not result.data:
            return {
                "user_id": user_id,
                "profile_visibility": "public",
                "contact_visibility": "clients_only",
                "allow_search_indexing": False,
                "show_in_leaderboard": True,
                "show_in_talent_pool": True,
            }
            
        return result.data
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/privacy/{user_id}")
async def update_privacy_settings(user_id: str, settings: PrivacyUpdate, supabase: Client = Depends(get_db)):
    """
    更新隱私設定
    """
    try:
        update_data = settings.dict(exclude_unset=True)
        update_data["user_id"] = user_id

        result = supabase.table("privacy_settings").upsert(
            update_data, 
            on_conflict="user_id"
        ).execute()
        
        return {"status": "隱私設定已儲存", "data": result.data}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
