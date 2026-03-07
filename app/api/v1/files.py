# ============================================================
# TrustCase API - File Upload Routes (檔案上傳)
# ============================================================

from fastapi import APIRouter, Depends, UploadFile, File, Form

from core.auth import AuthContext, get_current_user
from core.errors import NotFoundError
from services import file as file_svc

router = APIRouter(tags=["Files"])


@router.post("/files/upload", status_code=201)
async def upload_file(
    file: UploadFile = File(...),
    context: str = Form("general"),
    related_id: str = Form(""),
    auth: AuthContext = Depends(get_current_user),
):
    """
    通用檔案上傳

    context: general | deliverable | evidence
    related_id: 關聯的 project_id 或 milestone_id
    """
    content = await file.read()

    return await file_svc.upload(
        user_id=auth.user_id,
        file_content=content,
        file_name=file.filename or "unnamed",
        mime_type=file.content_type or "application/octet-stream",
        context=context,
        related_id=related_id,
    )


@router.get("/files/{file_id}")
async def get_file(file_id: str, auth: AuthContext = Depends(get_current_user)):
    result = await file_svc.get_by_id(file_id)
    if not result:
        raise NotFoundError("File")
    return result
