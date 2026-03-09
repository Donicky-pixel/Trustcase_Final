# ============================================================
# TrustCase API - Deliverable Routes (交付物)
# 對應: epic_transaction.feature §US-TXN-002
# ============================================================

from fastapi import APIRouter, Depends, Form

from api.v1.deps import get_current_user
from core.errors import NotFoundError
from services import deliverable as dlv_svc

router = APIRouter()


@router.post("/milestones/{milestone_id}/submit", status_code=200)
async def submit_delivery(
    milestone_id: str,
    attachment_id: str = Form(...),
    description: str = Form(""),
    current_user: dict = Depends(get_current_user),
):
    """
    接案者提交交付物（需先呼叫 POST /files/upload 取得 attachment_id）

    - 從 attachments 表讀取 url/filename/file_size
    - 寫入 deliverables 表
    - 里程碑狀態變為 submitted
    """
    return await dlv_svc.submit(
        milestone_id=milestone_id,
        user_id=current_user["id"],
        attachment_id=attachment_id,
        description=description,
    )


@router.get("/deliverables/{delivery_id}")
async def get_delivery(delivery_id: str, current_user: dict = Depends(get_current_user)):
    result = await dlv_svc.get_by_id(delivery_id)
    if not result:
        raise NotFoundError("Deliverable")
    return result


@router.get("/deliverables/{delivery_id}/verify")
async def verify_delivery(delivery_id: str, current_user: dict = Depends(get_current_user)):
    """驗證交付物 Hash (防篡改)"""
    return await dlv_svc.verify_hash(delivery_id)


@router.get("/milestones/{milestone_id}/deliverables")
async def list_deliveries(milestone_id: str, current_user: dict = Depends(get_current_user)):
    """列出里程碑下的所有交付物"""
    return await dlv_svc.get_by_milestone(milestone_id)
