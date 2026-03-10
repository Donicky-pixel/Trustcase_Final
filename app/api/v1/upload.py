from fastapi import APIRouter, UploadFile, File, HTTPException, Depends
from supabase import Client
from api.deps import get_db
from api.v1.deps import get_current_user
from services import upload_service

router = APIRouter()


@router.post("/avatar")
async def upload_avatar(
    file: UploadFile = File(...),
    supabase: Client = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    """上傳使用者頭像"""
    return await upload_service.upload_avatar(supabase, current_user["id"], file)
