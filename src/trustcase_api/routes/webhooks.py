# ============================================================
# TrustCase API - Webhook Routes (藍新金流)
# 對應: TrustCase_API_Specification.md §7.6
#
# 藍新 Callback:
#   NotifyURL — 背景通知 (POST)，必須回傳 200
#   ReturnURL — 前端導向 (POST)，重導回前端頁面
#
# Phase 0: Mock — 不驗證 CheckMacValue
# Phase 1: AES 解密 TradeInfo + 驗證 TradeSha
# ============================================================

from fastapi import APIRouter, Request
from fastapi.responses import PlainTextResponse, RedirectResponse

from ..services import newebpay
from ..services import milestone as ms_svc

router = APIRouter(tags=["Webhooks"])


@router.post("/webhooks/newebpay/notify")
async def newebpay_notify(request: Request):
    """
    藍新背景通知

    Phase 1 流程:
      1. 取得 TradeInfo, TradeSha
      2. 驗證 TradeSha = SHA256(HashKey + TradeInfo + HashIV)
      3. AES 解密 TradeInfo → JSON
      4. 根據 Status 更新付款狀態
      5. 回傳 200 (藍新要求)
    """
    form_data = await request.form()
    raw_data = dict(form_data)

    # Phase 0: 直接處理 mock data
    # Phase 1: 解密 + 驗證
    result = await newebpay.handle_notify(raw_data)

    # 更新里程碑狀態
    if result.get("payment_status") == "authorized" and result.get("milestone_id"):
        await ms_svc.handle_payment_authorized(
            result["milestone_id"],
            result.get("trade_no", ""),
        )

    # 藍新要求回傳 200
    return PlainTextResponse("OK")


@router.post("/webhooks/newebpay/return")
async def newebpay_return(request: Request):
    """
    藍新前端導向 — 付款完成後重導回前端

    Phase 0: 導回 localhost
    Phase 1: 導回正式前端 URL + 付款結果參數
    """
    form_data = await request.form()
    raw_data = dict(form_data)

    # Phase 0: 導回前端
    status = raw_data.get("Status", "UNKNOWN")
    order_no = raw_data.get("MerchantOrderNo", "")

    redirect_url = f"http://localhost:3000/payment/result?status={status}&order={order_no}"
    return RedirectResponse(url=redirect_url, status_code=303)


@router.post("/webhooks/newebpay/test")
async def newebpay_test_webhook(body: dict):
    """
    測試用 webhook — 模擬藍新 callback

    使用方式:
      POST /api/v1/webhooks/newebpay/test
      {
        "MerchantOrderNo": "TXN_xxx",
        "Status": "SUCCESS",
        "TradeNo": "NP_xxx"
      }
    """
    result = await newebpay.handle_notify(body)

    if result.get("payment_status") == "authorized" and result.get("milestone_id"):
        await ms_svc.handle_payment_authorized(
            result["milestone_id"],
            result.get("trade_no", ""),
        )

    return result
