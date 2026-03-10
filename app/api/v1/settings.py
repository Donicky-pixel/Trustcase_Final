import logging
from fastapi import APIRouter, HTTPException, Depends
from supabase import Client
from api.deps import get_admin_db
from api.v1.deps import get_current_user
from schemas.settings import ServiceSettingsUpdate, NotificationUpdate, PrivacyUpdate
from services import settings_service

logger = logging.getLogger(__name__)
router = APIRouter()


# --- 服務設定 ---
@router.get("/service")
async def get_service_settings(supabase: Client = Depends(get_admin_db), current_user: dict = Depends(get_current_user)):
    """獲取服務顯示設定"""
    try:
        return await settings_service.get_service_settings(supabase, current_user["id"])
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/service")
async def update_service_settings(settings: ServiceSettingsUpdate, supabase: Client = Depends(get_admin_db), current_user: dict = Depends(get_current_user)):
    """更新服務顯示設定"""
    try:
        return await settings_service.update_service_settings(supabase, current_user["id"], settings.dict(exclude_unset=True))
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


# --- 通知設定 ---
@router.get("/notification")
async def get_notification_settings(supabase: Client = Depends(get_admin_db), current_user: dict = Depends(get_current_user)):
    """獲取通知設定"""
    try:
        return await settings_service.get_notification_settings(supabase, current_user["id"])
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/notification")
async def update_notification_settings(settings: NotificationUpdate, supabase: Client = Depends(get_admin_db), current_user: dict = Depends(get_current_user)):
    """更新通知設定"""
    try:
        return await settings_service.update_notification_settings(supabase, current_user["id"], settings.dict(exclude_unset=True))
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


# --- 隱私設定 ---
@router.get("/privacy")
async def get_privacy_settings(supabase: Client = Depends(get_admin_db), current_user: dict = Depends(get_current_user)):
    """獲取隱私設定"""
    try:
        return await settings_service.get_privacy_settings(supabase, current_user["id"])
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/privacy")
async def update_privacy_settings(settings: PrivacyUpdate, supabase: Client = Depends(get_admin_db), current_user: dict = Depends(get_current_user)):
    """更新隱私設定"""
    try:
        return await settings_service.update_privacy_settings(supabase, current_user["id"], settings.dict(exclude_unset=True))
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
