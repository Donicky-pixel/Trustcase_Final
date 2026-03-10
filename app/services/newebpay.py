# ============================================================
# TrustCase API - NewebPayService (藍新金流)
# 對應: TrustCase_API_Specification.md §7.2
#
# 金流模式: 授權 (Auth) + 請款 (Capture)
#   1. 業主入金 → MPG 付款頁面 → 授權成功 (佔額度，未扣款)
#   2. 業主驗收 → Close API → 請款 (正式扣款)
#   3. 退款 → Close API (Cancel/Refund)
#
# 有 newebpay_merchant_id → 真實串接
# 沒有 → mock 模式
#
# 藍新文件: https://www.newebpay.com/website/Page/content/download_api
# ============================================================

import hashlib
import json
import uuid
import time
import logging
import asyncio
import urllib.request
import urllib.error
import urllib.parse
import ssl
from datetime import datetime, timezone
from typing import Optional

from core.config import get_settings

logger = logging.getLogger(__name__)


# ── In-memory payment records ────────────────────────────────

_payments: dict[str, dict] = {}


# ── Helpers ──────────────────────────────────────────────────

def _gen_id(prefix: str) -> str:
    return f"{prefix}_{uuid.uuid4().hex[:20]}"


def _now() -> str:
    return datetime.now(timezone.utc).isoformat()


def _has_credentials() -> bool:
    s = get_settings()
    return bool(s.newebpay_merchant_id and s.newebpay_hash_key and s.newebpay_hash_iv)


# ── AES-256-CBC 加密/解密 (藍新規格) ────────────────────────

def _pkcs7_pad(data: bytes, block_size: int = 16) -> bytes:
    """PKCS7 padding to block_size (AES block size 固定 16 bytes，不論 AES-128/192/256)"""
    pad_len = block_size - (len(data) % block_size)
    return data + bytes([pad_len] * pad_len)


def _pkcs7_unpad(data: bytes) -> bytes:
    """Remove PKCS7 padding"""
    pad_len = data[-1]
    return data[:-pad_len]


def _aes_encrypt(plaintext: str) -> str:
    """AES-256-CBC 加密 → hex string (藍新 TradeInfo)"""
    try:
        from Crypto.Cipher import AES
    except ImportError:
        # pycryptodome 沒裝，試 cryptography
        try:
            from cryptography.hazmat.primitives.ciphers import Cipher, algorithms, modes
            from cryptography.hazmat.primitives import padding
            from cryptography.hazmat.backends import default_backend

            s = get_settings()
            key = s.newebpay_hash_key.encode("utf-8")
            iv = s.newebpay_hash_iv.encode("utf-8")

            padder = padding.PKCS7(128).padder()
            padded = padder.update(plaintext.encode("utf-8")) + padder.finalize()

            cipher = Cipher(algorithms.AES(key), modes.CBC(iv), backend=default_backend())
            enc = cipher.encryptor()
            ct = enc.update(padded) + enc.finalize()
            return ct.hex()
        except ImportError:
            logger.warning("[NewebPay] No crypto library available, using mock")
            return f"mock_encrypted_{hashlib.md5(plaintext.encode()).hexdigest()}"

    s = get_settings()
    key = s.newebpay_hash_key.encode("utf-8")
    iv = s.newebpay_hash_iv.encode("utf-8")
    cipher = AES.new(key, AES.MODE_CBC, iv)
    padded = _pkcs7_pad(plaintext.encode("utf-8"))
    encrypted = cipher.encrypt(padded)
    return encrypted.hex()


def _aes_decrypt(ciphertext_hex: str) -> str:
    """AES-256-CBC 解密 hex string → plaintext (藍新 TradeInfo)"""
    try:
        from Crypto.Cipher import AES
    except ImportError:
        try:
            from cryptography.hazmat.primitives.ciphers import Cipher, algorithms, modes
            from cryptography.hazmat.primitives import padding
            from cryptography.hazmat.backends import default_backend

            s = get_settings()
            key = s.newebpay_hash_key.encode("utf-8")
            iv = s.newebpay_hash_iv.encode("utf-8")
            ct = bytes.fromhex(ciphertext_hex)

            cipher = Cipher(algorithms.AES(key), modes.CBC(iv), backend=default_backend())
            dec = cipher.decryptor()
            padded = dec.update(ct) + dec.finalize()

            unpadder = padding.PKCS7(128).unpadder()
            data = unpadder.update(padded) + unpadder.finalize()
            return data.decode("utf-8")
        except ImportError:
            logger.warning("[NewebPay] No crypto library for decrypt")
            return "{}"

    s = get_settings()
    key = s.newebpay_hash_key.encode("utf-8")
    iv = s.newebpay_hash_iv.encode("utf-8")
    ct = bytes.fromhex(ciphertext_hex)
    cipher = AES.new(key, AES.MODE_CBC, iv)
    decrypted = cipher.decrypt(ct)
    return _pkcs7_unpad(decrypted).decode("utf-8")


def _create_trade_sha(trade_info_hex: str) -> str:
    """SHA256 驗證碼 = SHA256(HashKey={key}&{trade_info}&HashIV={iv})"""
    s = get_settings()
    raw = f"HashKey={s.newebpay_hash_key}&{trade_info_hex}&HashIV={s.newebpay_hash_iv}"
    return hashlib.sha256(raw.encode("utf-8")).hexdigest().upper()


# ── 建立付款 (MPG) ──────────────────────────────────────────

async def create_payment(
    milestone_id: str,
    amount: int,
    description: str,
    payment_method: str = "credit_card",
    email: str = "",
) -> dict:
    """
    建立藍新 MPG 付款頁面

    有 credentials → 組合真實 MPG form data (AES + SHA256)
    沒有 → mock checkout URL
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
        "status": "pending",
        "newebpay_trade_no": None,
        "authorized_at": None,
        "captured_at": None,
        "created_at": _now(),
    }
    _payments[payment["id"]] = payment

    if _has_credentials():
        # ── 真實 MPG form data ──────────────────────────────
        trade_info_raw = urllib.parse.urlencode({
            "MerchantID": settings.newebpay_merchant_id,
            "RespondType": "JSON",
            "TimeStamp": str(int(time.time())),
            "Version": "2.0",
            "MerchantOrderNo": order_no,
            "Amt": amount,
            "ItemDesc": description[:50],
            "NotifyURL": settings.newebpay_notify_url,
            "ReturnURL": settings.newebpay_return_url,
            "CREDIT": 1 if payment_method == "credit_card" else 0,
            "VACC": 1 if payment_method == "atm" else 0,
            "TokenTerm": email or "user@trustcase.io",
        })

        trade_info = _aes_encrypt(trade_info_raw)
        trade_sha = _create_trade_sha(trade_info)
        checkout_url = f"{settings.newebpay_api_url}/MPG/mpg_gateway"

        logger.info(f"[NewebPay] ✅ Real MPG form created: {order_no}")

        return {
            "payment_id": payment["id"],
            "order_no": order_no,
            "checkout_url": checkout_url,
            "amount": amount,
            "status": "pending",
            "expires_at": _now(),
            # 前端需要這些組 POST form
            "form_data": {
                "MerchantID": settings.newebpay_merchant_id,
                "TradeInfo": trade_info,
                "TradeSha": trade_sha,
                "Version": "2.0",
            },
        }
    else:
        # ── Mock ────────────────────────────────────────────
        checkout_url = f"{settings.newebpay_api_url}/MPG/mpg_gateway"
        logger.info(f"[NewebPay] Mock payment created: {order_no}")

        return {
            "payment_id": payment["id"],
            "order_no": order_no,
            "checkout_url": checkout_url,
            "amount": amount,
            "status": "pending",
            "expires_at": _now(),
        }


# ── 處理 Notify callback ────────────────────────────────────

async def handle_notify(raw_data: dict) -> dict:
    """
    處理藍新 NotifyURL callback

    有 credentials → AES 解密 TradeInfo + 驗證 TradeSha
    沒有 → 直接讀 mock data
    """
    if _has_credentials() and raw_data.get("TradeInfo"):
        # ── 真實解密 ────────────────────────────────────────
        trade_info_hex = raw_data["TradeInfo"]
        trade_sha = raw_data.get("TradeSha", "")

        # 驗證 SHA
        expected_sha = _create_trade_sha(trade_info_hex)
        if trade_sha != expected_sha:
            logger.error(f"[NewebPay] ⚠️ TradeSha mismatch! Expected: {expected_sha[:16]}...")
            return {"status": "error", "message": "TradeSha verification failed"}

        # 解密
        try:
            decrypted = _aes_decrypt(trade_info_hex)
            parsed = json.loads(decrypted)
            result = parsed.get("Result", parsed)
        except Exception as e:
            logger.error(f"[NewebPay] ⚠️ Decrypt failed: {e}")
            return {"status": "error", "message": f"Decrypt failed: {e}"}

        order_no = result.get("MerchantOrderNo", "")
        status = parsed.get("Status", "")
        trade_no = result.get("TradeNo", "")

        logger.info(f"[NewebPay] Notify decrypted: order={order_no} status={status}")
    else:
        # ── Mock data ───────────────────────────────────────
        order_no = raw_data.get("MerchantOrderNo", "")
        status = raw_data.get("Status", "SUCCESS")
        trade_no = raw_data.get("TradeNo", _gen_id("NP"))

    # 找對應的 payment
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


# ── 請款 (Capture) ──────────────────────────────────────────

async def capture_payment(payment_id: str) -> dict:
    """
    請款 — 業主驗收後正式扣款

    有 credentials → POST /API/CreditCard/Close (CloseType=1)
    沒有 → mock 直接改狀態
    """
    payment = _payments.get(payment_id)
    if not payment:
        return {"status": "error", "message": "Payment not found"}

    if payment["status"] != "authorized":
        return {"status": "error", "message": f"Cannot capture in '{payment['status']}' status"}

    if _has_credentials() and payment.get("newebpay_trade_no"):
        # ── 真實 Close API ──────────────────────────────────
        settings = get_settings()
        close_data = urllib.parse.urlencode({
            "RespondType": "JSON",
            "Version": "1.0",
            "Amt": payment["amount"],
            "MerchantOrderNo": payment["order_no"],
            "TradeNo": payment["newebpay_trade_no"],
            "CloseType": 1,  # 1=請款
        })

        encrypted = _aes_encrypt(close_data)

        post_data = urllib.parse.urlencode({
            "MerchantID_": settings.newebpay_merchant_id,
            "PostData_": encrypted,
        }).encode("utf-8")

        url = f"{settings.newebpay_api_url}/API/CreditCard/Close"
        req = urllib.request.Request(url, data=post_data, method="POST",
                                     headers={"Content-Type": "application/x-www-form-urlencoded"})

        try:
            result = await asyncio.to_thread(
                lambda: _do_http(req)
            )
            logger.info(f"[NewebPay] Close API response: {result.get('Status')}")

            if result.get("Status") == "SUCCESS":
                payment["status"] = "captured"
                payment["captured_at"] = _now()
                return {"status": "success", "payment_id": payment["id"],
                        "amount": payment["amount"], "captured_at": payment["captured_at"]}
            else:
                return {"status": "error", "message": result.get("Message", "Capture failed")}
        except Exception as e:
            logger.error(f"[NewebPay] Close API failed: {e}")
            return {"status": "error", "message": str(e)}
    else:
        # ── Mock ────────────────────────────────────────────
        payment["status"] = "captured"
        payment["captured_at"] = _now()
        return {"status": "success", "payment_id": payment["id"],
                "amount": payment["amount"], "captured_at": payment["captured_at"]}


# ── 退款 / 取消授權 ─────────────────────────────────────────

async def refund_payment(payment_id: str, amount: Optional[int] = None) -> dict:
    """
    退款 — 爭議後退款給業主

    有 credentials → POST /API/CreditCard/Close (CloseType=2)
    沒有 → mock
    """
    payment = _payments.get(payment_id)
    if not payment:
        return {"status": "error", "message": "Payment not found"}

    refund_amount = amount or payment["amount"]

    if _has_credentials() and payment.get("newebpay_trade_no"):
        settings = get_settings()
        close_data = urllib.parse.urlencode({
            "RespondType": "JSON",
            "Version": "1.0",
            "Amt": refund_amount,
            "MerchantOrderNo": payment["order_no"],
            "TradeNo": payment["newebpay_trade_no"],
            "CloseType": 2,  # 2=退款
        })

        encrypted = _aes_encrypt(close_data)
        post_data = urllib.parse.urlencode({
            "MerchantID_": settings.newebpay_merchant_id,
            "PostData_": encrypted,
        }).encode("utf-8")

        url = f"{settings.newebpay_api_url}/API/CreditCard/Close"
        req = urllib.request.Request(url, data=post_data, method="POST",
                                     headers={"Content-Type": "application/x-www-form-urlencoded"})

        try:
            result = await asyncio.to_thread(lambda: _do_http(req))
            logger.info(f"[NewebPay] Refund response: {result.get('Status')}")
        except Exception as e:
            logger.error(f"[NewebPay] Refund API failed: {e}")

    payment["status"] = "refunded"
    return {"status": "success", "payment_id": payment["id"], "refund_amount": refund_amount}


# ── HTTP helper ──────────────────────────────────────────────

def _do_http(req: urllib.request.Request) -> dict:
    """同步 HTTP request (用 asyncio.to_thread 包成 async)"""
    ctx = ssl.create_default_context()
    try:
        with urllib.request.urlopen(req, timeout=30, context=ctx) as resp:
            return json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as e:
        body = e.read().decode() if e.fp else ""
        return {"Status": "ERROR", "Message": f"HTTP {e.code}: {body[:200]}"}
    except Exception as e:
        return {"Status": "ERROR", "Message": str(e)}


# ── 查詢 ─────────────────────────────────────────────────────

async def get_by_milestone(milestone_id: str) -> Optional[dict]:
    for p in _payments.values():
        if p["milestone_id"] == milestone_id:
            return p
    return None


async def get_by_order_no(order_no: str) -> Optional[dict]:
    for p in _payments.values():
        if p["order_no"] == order_no:
            return p
    return None


# ── Test helpers ─────────────────────────────────────────────

def _get_all() -> list[dict]:
    return list(_payments.values())

def _clear():
    _payments.clear()
