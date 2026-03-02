import logging
from fastapi import APIRouter, HTTPException, Depends
from supabase import Client
from src.trustcase_api.api.deps import get_db, resolve_user_id
from src.trustcase_api.schemas.settings import ServiceSettingsUpdate, NotificationUpdate, PrivacyUpdate
from src.trustcase_api.services import settings_service

logger = logging.getLogger(__name__)
router = APIRouter()


# --- 服務設定 ---
@router.get("/service/{user_id}")
async def get_service_settings(user_id: str, supabase: Client = Depends(get_db)):
    """獲取服務顯示設定"""
    try:
        actual_id = await resolve_user_id(user_id, supabase)
        return await settings_service.get_service_settings(supabase, actual_id)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/service/{user_id}")
async def update_service_settings(user_id: str, settings: ServiceSettingsUpdate, supabase: Client = Depends(get_db)):
    """更新服務顯示設定"""
    try:
        actual_id = await resolve_user_id(user_id, supabase)
        return await settings_service.update_service_settings(supabase, actual_id, settings.dict(exclude_unset=True))
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


# --- 通知設定 ---
@router.get("/notification/{user_id}")
async def get_notification_settings(user_id: str, supabase: Client = Depends(get_db)):
    """獲取通知設定"""
    try:
        actual_id = await resolve_user_id(user_id, supabase)
        return await settings_service.get_notification_settings(supabase, actual_id)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/notification/{user_id}")
async def update_notification_settings(user_id: str, settings: NotificationUpdate, supabase: Client = Depends(get_db)):
    """更新通知設定"""
    try:
        actual_id = await resolve_user_id(user_id, supabase)
        return await settings_service.update_notification_settings(supabase, actual_id, settings.dict(exclude_unset=True))
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


# --- 隱私設定 ---
@router.get("/privacy/{user_id}")
async def get_privacy_settings(user_id: str, supabase: Client = Depends(get_db)):
    """獲取隱私設定"""
    try:
        actual_id = await resolve_user_id(user_id, supabase)
        return await settings_service.get_privacy_settings(supabase, actual_id)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/privacy/{user_id}")
async def update_privacy_settings(user_id: str, settings: PrivacyUpdate, supabase: Client = Depends(get_db)):
    """更新隱私設定"""
    try:
        actual_id = await resolve_user_id(user_id, supabase)
        return await settings_service.update_privacy_settings(supabase, actual_id, settings.dict(exclude_unset=True))
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
