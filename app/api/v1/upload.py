<<<<<<< HEAD
from fastapi import APIRouter, UploadFile, File, HTTPException, Depends
from supabase import Client
from api.deps import get_db
from api.v1.deps import get_current_user
=======
﻿from fastapi import APIRouter, UploadFile, File, HTTPException, Depends
from supabase import Client
from api.deps import get_db, resolve_user_id
>>>>>>> origin/trustcase_dev_v2
from services import upload_service

router = APIRouter()


<<<<<<< HEAD
@router.post("/avatar")
async def upload_avatar(
    file: UploadFile = File(...),
    supabase: Client = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    """上傳使用者頭像"""
    return await upload_service.upload_avatar(supabase, current_user["id"], file)
=======
@router.post("/avatar/{user_id}")
async def upload_avatar(
    user_id: str,
    file: UploadFile = File(...),
    supabase: Client = Depends(get_db),
):
    """上傳使用者頭像"""
    actual_id = await resolve_user_id(user_id, supabase)
    return await upload_service.upload_avatar(supabase, actual_id, file)
>>>>>>> origin/trustcase_dev_v2
