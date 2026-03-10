# ============================================================
# TrustCase API - Webhook Routes (藍新金流)
# 對應: TrustCase_API_Specification.md §7.6
# ============================================================

import os
from fastapi import APIRouter, Request
from fastapi.responses import PlainTextResponse, RedirectResponse

from services import newebpay
from services import milestone as ms_svc

router = APIRouter(tags=["Webhooks"])

# 從環境變數讀取前端 URL，部署時設定
FRONTEND_URL = os.environ.get("FRONTEND_URL", "http://localhost:3000")


@router.post("/webhooks/newebpay/notify")
async def newebpay_notify(request: Request):
    """藍新背景通知 — 付款完成後的 server-to-server callback"""
    form_data = await request.form()
    raw_data = dict(form_data)

    result = await newebpay.handle_notify(raw_data)

    if result.get("payment_status") == "authorized" and result.get("milestone_id"):
        await ms_svc.handle_payment_authorized(
            result["milestone_id"],
            result.get("trade_no", ""),
        )

    return PlainTextResponse("OK")


@router.post("/webhooks/newebpay/return")
async def newebpay_return(request: Request):
    """藍新前端導向 — 付款完成後重導回前端"""
    form_data = await request.form()
    raw_data = dict(form_data)

    status = raw_data.get("Status", "UNKNOWN")
    order_no = raw_data.get("MerchantOrderNo", "")

    redirect_url = f"{FRONTEND_URL}/payment/result?status={status}&order={order_no}"
    return RedirectResponse(url=redirect_url, status_code=303)


@router.post("/webhooks/newebpay/test")
async def newebpay_test_webhook(body: dict):
    """測試用 webhook — 模擬藍新 callback（僅限開發環境）"""
    from fastapi import HTTPException
    if not (os.environ.get("DEBUG") == "true" or os.environ.get("TESTING")):
        raise HTTPException(status_code=403, detail="Test endpoint disabled in production")
    result = await newebpay.handle_notify(body)

    if result.get("payment_status") == "authorized" and result.get("milestone_id"):
        await ms_svc.handle_payment_authorized(
            result["milestone_id"],
            result.get("trade_no", ""),
        )

    return result
