# ============================================================
# TrustCase API - File Upload Routes (檔案上傳)
# ============================================================

from fastapi import APIRouter, Depends, UploadFile, File, Form

<<<<<<< HEAD
from api.v1.deps import get_current_user
=======
from core.auth import AuthContext, get_current_user
>>>>>>> origin/trustcase_dev_v2
from core.errors import NotFoundError
from services import file as file_svc

router = APIRouter(tags=["Files"])


@router.post("/files/upload", status_code=201)
async def upload_file(
    file: UploadFile = File(...),
<<<<<<< HEAD
    related_id: str = Form(...),   # milestone_id (UUID), attachable_id NOT NULL
    context: str = Form("deliverable"),
    current_user: dict = Depends(get_current_user),
=======
    context: str = Form("general"),
    related_id: str = Form(""),
    auth: AuthContext = Depends(get_current_user),
>>>>>>> origin/trustcase_dev_v2
):
    """
    通用檔案上傳

<<<<<<< HEAD
    context: deliverable | general | evidence
    related_id: 關聯的 milestone_id（必填）
=======
    context: general | deliverable | evidence
    related_id: 關聯的 project_id 或 milestone_id
>>>>>>> origin/trustcase_dev_v2
    """
    content = await file.read()

    return await file_svc.upload(
<<<<<<< HEAD
        user_id=current_user["id"],
        file_content=content,
        file_name=file.filename or "unnamed",
        mime_type=file.content_type or "application/octet-stream",
        attachable_type=context,
        attachable_id=related_id,
=======
        user_id=auth.user_id,
        file_content=content,
        file_name=file.filename or "unnamed",
        mime_type=file.content_type or "application/octet-stream",
        context=context,
        related_id=related_id,
>>>>>>> origin/trustcase_dev_v2
    )


@router.get("/files/{file_id}")
<<<<<<< HEAD
async def get_file(file_id: str, current_user: dict = Depends(get_current_user)):
=======
async def get_file(file_id: str, auth: AuthContext = Depends(get_current_user)):
>>>>>>> origin/trustcase_dev_v2
    result = await file_svc.get_by_id(file_id)
    if not result:
        raise NotFoundError("File")
    return result
