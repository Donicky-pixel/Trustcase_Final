# ============================================================
# TrustCase API - File Upload Routes (檔案上傳)
# ============================================================

from fastapi import APIRouter, Depends, UploadFile, File, Form

from api.v1.deps import get_current_user
from core.errors import NotFoundError
from services import file as file_svc

router = APIRouter(tags=["Files"])


@router.post("/files/upload", status_code=201)
async def upload_file(
    file: UploadFile = File(...),
    related_id: str = Form(...),   # milestone_id (UUID), attachable_id NOT NULL
    context: str = Form("deliverable"),
    current_user: dict = Depends(get_current_user),
):
    """
    通用檔案上傳

    context: deliverable | general | evidence
    related_id: 關聯的 milestone_id（必填）
    """
    content = await file.read()

    return await file_svc.upload(
        user_id=current_user["id"],
        file_content=content,
        file_name=file.filename or "unnamed",
        mime_type=file.content_type or "application/octet-stream",
        attachable_type=context,
        attachable_id=related_id,
    )


@router.get("/files/{file_id}")
async def get_file(file_id: str, current_user: dict = Depends(get_current_user)):
    result = await file_svc.get_by_id(file_id)
    if not result:
        raise NotFoundError("File")
    return result


@router.get("/files/{file_id}/download")
async def get_download_url(file_id: str, current_user: dict = Depends(get_current_user)):
    """產生帶時效的下載 URL（S3 presigned 或 Supabase signed）"""
    return await file_svc.get_download_url(file_id)
