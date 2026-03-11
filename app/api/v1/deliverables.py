# ============================================================
# TrustCase API - Deliverable Routes (交付物)
# 對應: epic_transaction.feature §US-TXN-002
# ============================================================

<<<<<<< HEAD
from fastapi import APIRouter, Depends, Form

from api.v1.deps import get_current_user
from core.errors import NotFoundError
from services import deliverable as dlv_svc

router = APIRouter()


@router.get("/deliverables/{delivery_id}")
async def get_delivery(delivery_id: str, current_user: dict = Depends(get_current_user)):
=======
from fastapi import APIRouter, Depends, UploadFile, File, Form

from core.auth import AuthContext, get_current_user
from core.errors import NotFoundError
from services import deliverable as dlv_svc

router = APIRouter(tags=["Deliverables"])


@router.post("/milestones/{milestone_id}/submit", status_code=200)
async def submit_delivery(
    milestone_id: str,
    file: UploadFile = File(...),
    description: str = Form(""),
    auth: AuthContext = Depends(get_current_user),
):
    """
    接案者上傳交付物

    - 自動計算 SHA-256 Hash 存證
    - 里程碑狀態變為 submitted (紅燈)
    """
    content = await file.read()

    return await dlv_svc.submit(
        milestone_id=milestone_id,
        user_id=auth.user_id,
        file_content=content,
        file_name=file.filename or "unnamed",
        mime_type=file.content_type or "application/octet-stream",
        description=description,
    )


@router.get("/deliverables/{delivery_id}")
async def get_delivery(delivery_id: str, auth: AuthContext = Depends(get_current_user)):
>>>>>>> origin/trustcase_dev_v2
    result = await dlv_svc.get_by_id(delivery_id)
    if not result:
        raise NotFoundError("Deliverable")
    return result


@router.get("/deliverables/{delivery_id}/verify")
<<<<<<< HEAD
async def verify_delivery(delivery_id: str, current_user: dict = Depends(get_current_user)):
=======
async def verify_delivery(delivery_id: str, auth: AuthContext = Depends(get_current_user)):
>>>>>>> origin/trustcase_dev_v2
    """驗證交付物 Hash (防篡改)"""
    return await dlv_svc.verify_hash(delivery_id)


@router.get("/milestones/{milestone_id}/deliverables")
<<<<<<< HEAD
async def list_deliveries(milestone_id: str, current_user: dict = Depends(get_current_user)):
=======
async def list_deliveries(milestone_id: str, auth: AuthContext = Depends(get_current_user)):
>>>>>>> origin/trustcase_dev_v2
    """列出里程碑下的所有交付物"""
    return await dlv_svc.get_by_milestone(milestone_id)
