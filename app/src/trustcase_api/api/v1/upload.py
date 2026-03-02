from fastapi import APIRouter, UploadFile, File, HTTPException, Depends
from supabase import Client
from src.trustcase_api.api.deps import get_db, resolve_user_id
from src.trustcase_api.services import upload_service

router = APIRouter()


@router.post("/avatar/{user_id}")
async def upload_avatar(
    user_id: str,
    file: UploadFile = File(...),
    supabase: Client = Depends(get_db),
):
    """上傳使用者頭像"""
    actual_id = await resolve_user_id(user_id, supabase)
    return await upload_service.upload_avatar(supabase, actual_id, file)
