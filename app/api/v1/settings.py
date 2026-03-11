<<<<<<< HEAD
import logging
from fastapi import APIRouter, HTTPException, Depends
from supabase import Client
from api.deps import get_admin_db
from api.v1.deps import get_current_user
=======
﻿import logging
from fastapi import APIRouter, HTTPException, Depends
from supabase import Client
from api.deps import get_db, resolve_user_id
>>>>>>> origin/trustcase_dev_v2
from schemas.settings import ServiceSettingsUpdate, NotificationUpdate, PrivacyUpdate
from services import settings_service

logger = logging.getLogger(__name__)
router = APIRouter()


# --- 服務設定 ---
<<<<<<< HEAD
@router.get("/service")
async def get_service_settings(supabase: Client = Depends(get_admin_db), current_user: dict = Depends(get_current_user)):
    """獲取服務顯示設定"""
    try:
        return await settings_service.get_service_settings(supabase, current_user["id"])
=======
@router.get("/service/{user_id}")
async def get_service_settings(user_id: str, supabase: Client = Depends(get_db)):
    """獲取服務顯示設定"""
    try:
        actual_id = await resolve_user_id(user_id, supabase)
        return await settings_service.get_service_settings(supabase, actual_id)
>>>>>>> origin/trustcase_dev_v2
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


<<<<<<< HEAD
@router.post("/service")
async def update_service_settings(settings: ServiceSettingsUpdate, supabase: Client = Depends(get_admin_db), current_user: dict = Depends(get_current_user)):
    """更新服務顯示設定"""
    try:
        return await settings_service.update_service_settings(supabase, current_user["id"], settings.dict(exclude_unset=True))
=======
@router.post("/service/{user_id}")
async def update_service_settings(user_id: str, settings: ServiceSettingsUpdate, supabase: Client = Depends(get_db)):
    """更新服務顯示設定"""
    try:
        actual_id = await resolve_user_id(user_id, supabase)
        return await settings_service.update_service_settings(supabase, actual_id, settings.dict(exclude_unset=True))
>>>>>>> origin/trustcase_dev_v2
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


# --- 通知設定 ---
<<<<<<< HEAD
@router.get("/notification")
async def get_notification_settings(supabase: Client = Depends(get_admin_db), current_user: dict = Depends(get_current_user)):
    """獲取通知設定"""
    try:
        return await settings_service.get_notification_settings(supabase, current_user["id"])
=======
@router.get("/notification/{user_id}")
async def get_notification_settings(user_id: str, supabase: Client = Depends(get_db)):
    """獲取通知設定"""
    try:
        actual_id = await resolve_user_id(user_id, supabase)
        return await settings_service.get_notification_settings(supabase, actual_id)
>>>>>>> origin/trustcase_dev_v2
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


<<<<<<< HEAD
@router.post("/notification")
async def update_notification_settings(settings: NotificationUpdate, supabase: Client = Depends(get_admin_db), current_user: dict = Depends(get_current_user)):
    """更新通知設定"""
    try:
        return await settings_service.update_notification_settings(supabase, current_user["id"], settings.dict(exclude_unset=True))
=======
@router.post("/notification/{user_id}")
async def update_notification_settings(user_id: str, settings: NotificationUpdate, supabase: Client = Depends(get_db)):
    """更新通知設定"""
    try:
        actual_id = await resolve_user_id(user_id, supabase)
        return await settings_service.update_notification_settings(supabase, actual_id, settings.dict(exclude_unset=True))
>>>>>>> origin/trustcase_dev_v2
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


# --- 隱私設定 ---
<<<<<<< HEAD
@router.get("/privacy")
async def get_privacy_settings(supabase: Client = Depends(get_admin_db), current_user: dict = Depends(get_current_user)):
    """獲取隱私設定"""
    try:
        return await settings_service.get_privacy_settings(supabase, current_user["id"])
=======
@router.get("/privacy/{user_id}")
async def get_privacy_settings(user_id: str, supabase: Client = Depends(get_db)):
    """獲取隱私設定"""
    try:
        actual_id = await resolve_user_id(user_id, supabase)
        return await settings_service.get_privacy_settings(supabase, actual_id)
>>>>>>> origin/trustcase_dev_v2
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


<<<<<<< HEAD
@router.post("/privacy")
async def update_privacy_settings(settings: PrivacyUpdate, supabase: Client = Depends(get_admin_db), current_user: dict = Depends(get_current_user)):
    """更新隱私設定"""
    try:
        return await settings_service.update_privacy_settings(supabase, current_user["id"], settings.dict(exclude_unset=True))
=======
@router.post("/privacy/{user_id}")
async def update_privacy_settings(user_id: str, settings: PrivacyUpdate, supabase: Client = Depends(get_db)):
    """更新隱私設定"""
    try:
        actual_id = await resolve_user_id(user_id, supabase)
        return await settings_service.update_privacy_settings(supabase, actual_id, settings.dict(exclude_unset=True))
>>>>>>> origin/trustcase_dev_v2
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
