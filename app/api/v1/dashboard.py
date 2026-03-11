# ============================================================
# TrustCase API - Dashboard Route
# GET /users/me/dashboard — 彙總查詢 Dashboard 資料
# ============================================================

from fastapi import APIRouter, Depends
from api.v1.deps import get_current_user
from services import dashboard as dashboard_svc

router = APIRouter(tags=["Dashboard"])


@router.get("/users/me/dashboard")
async def get_dashboard(current_user: dict = Depends(get_current_user)):
    role = current_user.get("identity_type", "client")
    return await dashboard_svc.get_dashboard(current_user["id"], role)
