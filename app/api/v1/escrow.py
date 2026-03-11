# ============================================================
# TrustCase API - Escrow Routes (資金託管)
# 對應: epic_transaction.feature
# ============================================================

from fastapi import APIRouter, Depends, HTTPException

from api.v1.deps import get_current_user
from core.errors import NotFoundError
from services import escrow as escrow_svc
from services import milestone as ms_svc

router = APIRouter(tags=["Escrow"])


@router.post("/milestones/{milestone_id}/escrow", status_code=200)
async def fund_milestone(milestone_id: str, current_user: dict = Depends(get_current_user)):
    """
    建立入金 Checkout Session

    回傳 checkout_url，前端跳轉讓業主付款
    """
    milestone = await ms_svc.get_by_id(milestone_id)
    if not milestone:
        raise NotFoundError("Milestone")

    return await escrow_svc.create_checkout(
        milestone_id=milestone_id,
        user_id=current_user["id"],
        amount=milestone["amount"],
    )


@router.get("/escrow/{escrow_id}")
async def get_escrow(escrow_id: str, current_user: dict = Depends(get_current_user)):
    result = await escrow_svc.get_by_id(escrow_id)
    if not result:
        raise NotFoundError("Escrow record")
    return result


@router.post("/escrow/{escrow_id}/release")
async def release_escrow(escrow_id: str, current_user: dict = Depends(get_current_user)):
    """業主驗收通過 → 釋放款項"""
    escrow_record = await escrow_svc.get_by_id(escrow_id)
    if not escrow_record:
        raise NotFoundError("Escrow record")
    milestone = await ms_svc.get_by_id(escrow_record["milestone_id"])
    from services.project_service import project_service
    project = await project_service.get_project(milestone["project_id"])
    if project["client_id"] != current_user["id"]:
        raise HTTPException(status_code=403, detail="Only the project client can release escrow")
    return await escrow_svc.release(escrow_id, current_user["id"])


@router.post("/escrow/{escrow_id}/refund")
async def refund_escrow(escrow_id: str, body: dict = {}, current_user: dict = Depends(get_current_user)):
    """爭議退款"""
    escrow_record = await escrow_svc.get_by_id(escrow_id)
    if not escrow_record:
        raise NotFoundError("Escrow record")
    milestone = await ms_svc.get_by_id(escrow_record["milestone_id"])
    from services.project_service import project_service
    project = await project_service.get_project(milestone["project_id"])
    if project["client_id"] != current_user["id"] and project.get("freelancer_id") != current_user["id"]:
        raise HTTPException(status_code=403, detail="Only project participants can request refund")
    return await escrow_svc.refund(
        escrow_id,
        current_user["id"],
        reason=body.get("reason", ""),
    )


@router.get("/users/me/escrow/balance")
async def get_my_balance(current_user: dict = Depends(get_current_user)):
    """查詢我的託管餘額"""
    return await escrow_svc.get_balance(current_user["id"])
