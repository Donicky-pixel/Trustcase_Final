# ============================================================
# TrustCase API - Escrow Routes (資金託管)
# 對應: epic_transaction.feature
# ============================================================

from fastapi import APIRouter, Depends

from core.auth import AuthContext, get_current_user
from core.errors import NotFoundError
from services import escrow as escrow_svc
from services import milestone as ms_svc

router = APIRouter(tags=["Escrow"])


@router.post("/milestones/{milestone_id}/escrow", status_code=200)
async def fund_milestone(milestone_id: str, auth: AuthContext = Depends(get_current_user)):
    """
    建立入金 Checkout Session

    回傳 checkout_url，前端跳轉讓業主付款
    """
    # 從里程碑查真實金額
    milestone = await ms_svc.get_by_id(milestone_id)
    if not milestone:
        raise NotFoundError("Milestone")

    return await escrow_svc.create_checkout(
        milestone_id=milestone_id,
        user_id=auth.user_id,
        amount=milestone["amount"],
    )


@router.get("/escrow/{escrow_id}")
async def get_escrow(escrow_id: str, auth: AuthContext = Depends(get_current_user)):
    result = await escrow_svc.get_by_id(escrow_id)
    if not result:
        raise NotFoundError("Escrow record")
    return result


@router.post("/escrow/{escrow_id}/release")
async def release_escrow(escrow_id: str, auth: AuthContext = Depends(get_current_user)):
    """業主驗收通過 → 釋放款項"""
    return await escrow_svc.release(escrow_id, auth.user_id)


@router.post("/escrow/{escrow_id}/refund")
async def refund_escrow(escrow_id: str, body: dict = {}, auth: AuthContext = Depends(get_current_user)):
    """爭議退款"""
    return await escrow_svc.refund(
        escrow_id,
        auth.user_id,
        reason=body.get("reason", ""),
    )


@router.get("/users/me/escrow/balance")
async def get_my_balance(auth: AuthContext = Depends(get_current_user)):
    """查詢我的託管餘額"""
    return await escrow_svc.get_balance(auth.user_id)
