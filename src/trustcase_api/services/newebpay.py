# ============================================================
# TrustCase API - NewebPayService (藍新金流)
# 對應: TrustCase_API_Specification.md §7.2 (原 Stripe)
#
# 金流模式: 授權 (Auth) + 請款 (Capture)
#   1. 業主入金 → MPG 付款頁面 → 授權成功 (佔額度，未扣款)
#   2. 業主驗收 → Close API → 請款 (正式扣款)
#   3. 退款 → Close API (Cancel/Refund)
#
# Phase 0: Mock (不真的打 API)
# Phase 1: 真實串接 ccore.newebpay.com (測試) / core.newebpay.com (正式)
# ============================================================

import hashlib
import json
import uuid
from datetime import datetime, timezone
from typing import Optional
from urllib.parse import urlencode

# Phase 1 imports:
# from Crypto.Cipher import AES
# import base64

from ..core.config import get_settings


def _gen_id(prefix: str) -> str:
    return f"{prefix}_{uuid.uuid4().hex[:20]}"


def _now() -> str:
    return datetime.now(timezone.utc).isoformat()


# ── Phase 0: In-memory payment records ───────────────────────

_payments: dict[str, dict] = {}


async def create_payment(
    milestone_id: str,
    amount: int,
    description: str,
    payment_method: str = "credit_card",
    email: str = "",
) -> dict:
    """
    建立藍新 MPG 付款頁面

    Phase 0: Mock — 返回假的付款 URL
    Phase 1: AES 加密 TradeInfo → 組合 MPG POST form data

    藍新參數:
      - MerchantID: 商店代號
      - TradeInfo: AES 加密的交易資訊
      - TradeSha: SHA256 驗證碼
      - Version: 2.0
    """
    settings = get_settings()
    order_no = _gen_id("TXN")

    payment = {
        "id": _gen_id("pay"),
        "order_no": order_no,
        "milestone_id": milestone_id,
        "amount": amount,
        "description": description,
        "payment_method": payment_method,
        "status": "pending",  # pending → authorized → captured → refunded
        "newebpay_trade_no": None,
        "authorized_at": None,
        "captured_at": None,
        "created_at": _now(),
    }

    _payments[payment["id"]] = payment

    # Phase 0: Mock payment URL
    # Phase 1: 組合真實 MPG form data
    #   trade_info = aes_encrypt({
    #     MerchantID, RespondType: "JSON", TimeStamp, Version: "2.0",
    #     MerchantOrderNo: order_no, Amt: amount, ItemDesc: description,
    #     NotifyURL: settings.newebpay_notify_url,
    #     ReturnURL: settings.newebpay_return_url,
    #     CREDIT: 1 if credit_card, VACC: 1 if atm,
    #     TokenTerm: email,
    #     # 關鍵: 不自動請款
    #     CREDITAGREEMENT: 1,  # 授權模式
    #   })
    #   trade_sha = sha256(f"HashKey={key}&{trade_info}&HashIV={iv}")
    checkout_url = f"{settings.newebpay_api_url}/MPG/mpg_gateway"

    return {
        "payment_id": payment["id"],
        "order_no": order_no,
        "checkout_url": checkout_url,
        "amount": amount,
        "status": "pending",
        "expires_at": _now(),
        # Phase 1: 加上這些欄位讓前端 POST form
        # "merchant_id": settings.newebpay_merchant_id,
        # "trade_info": encrypted_trade_info,
        # "trade_sha": trade_sha,
        # "version": "2.0",
    }


async def handle_notify(raw_data: dict) -> dict:
    """
    處理藍新 NotifyURL callback

    Phase 0: Mock — 直接更新 payment status
    Phase 1:
      1. 解密 TradeInfo (AES)
      2. 驗證 TradeSha (SHA256)
      3. 根據 Status 更新付款狀態
    """
    # Phase 1: 解密流程
    # trade_info = aes_decrypt(raw_data["TradeInfo"])
    # verify trade_sha
    # parsed = json.loads(trade_info)

    # Phase 0: 從 mock data 直接取
    order_no = raw_data.get("MerchantOrderNo", "")
    status = raw_data.get("Status", "SUCCESS")
    trade_no = raw_data.get("TradeNo", _gen_id("NP"))

    # 找到對應的 payment
    payment = None
    for p in _payments.values():
        if p["order_no"] == order_no:
            payment = p
            break

    if not payment:
        return {"status": "error", "message": f"Payment not found for order {order_no}"}

    if status == "SUCCESS":
        payment["status"] = "authorized"
        payment["newebpay_trade_no"] = trade_no
        payment["authorized_at"] = _now()
    else:
        payment["status"] = "failed"

    return {
        "status": "processed",
        "payment_id": payment["id"],
        "milestone_id": payment["milestone_id"],
        "payment_status": payment["status"],
        "trade_no": trade_no,
    }


async def capture_payment(payment_id: str) -> dict:
    """
    請款 (Capture) — 業主驗收後正式扣款

    Phase 0: Mock — 直接更新狀態
    Phase 1: POST to /API/CreditCard/Close
      {
        MerchantID, PostData_: aes_encrypt({
          RespondType: "JSON",
          Version: "1.0",
          Amt: amount,
          MerchantOrderNo: order_no,
          TradeNo: newebpay_trade_no,
          CloseType: 1,  # 請款
        })
      }
    """
    payment = _payments.get(payment_id)
    if not payment:
        return {"status": "error", "message": "Payment not found"}

    if payment["status"] != "authorized":
        return {"status": "error", "message": f"Cannot capture payment in '{payment['status']}' status"}

    payment["status"] = "captured"
    payment["captured_at"] = _now()

    return {
        "status": "success",
        "payment_id": payment["id"],
        "amount": payment["amount"],
        "captured_at": payment["captured_at"],
    }


async def refund_payment(payment_id: str, amount: Optional[int] = None) -> dict:
    """
    退款/取消授權

    Phase 0: Mock
    Phase 1: POST to /API/CreditCard/Close (CloseType: 2 = 退款)
    """
    payment = _payments.get(payment_id)
    if not payment:
        return {"status": "error", "message": "Payment not found"}

    refund_amount = amount or payment["amount"]
    payment["status"] = "refunded"

    return {
        "status": "success",
        "payment_id": payment["id"],
        "refund_amount": refund_amount,
    }


async def get_by_milestone(milestone_id: str) -> Optional[dict]:
    """查詢里程碑對應的付款記錄"""
    for p in _payments.values():
        if p["milestone_id"] == milestone_id:
            return p
    return None


# ── Phase 1: AES 加密/解密工具 ──────────────────────────────
# def _aes_encrypt(data: str) -> str:
#     settings = get_settings()
#     cipher = AES.new(
#         settings.newebpay_hash_key.encode(),
#         AES.MODE_CBC,
#         settings.newebpay_hash_iv.encode(),
#     )
#     padded = _pkcs7_pad(data.encode())
#     encrypted = cipher.encrypt(padded)
#     return encrypted.hex()
#
# def _sha256_hash(data: str) -> str:
#     return hashlib.sha256(data.encode()).hexdigest().upper()
#
# def _create_trade_sha(trade_info: str) -> str:
#     settings = get_settings()
#     raw = f"HashKey={settings.newebpay_hash_key}&{trade_info}&HashIV={settings.newebpay_hash_iv}"
#     return _sha256_hash(raw)


# Test helpers
def _get_all() -> list[dict]:
    return list(_payments.values())

def _clear():
    _payments.clear()
