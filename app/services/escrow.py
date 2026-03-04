# ============================================================
# TrustCase API - EscrowService (資金託管)
# 對應: TrustCase_PRD.md §史詩 3 - 交易與託管
#
# 狀態流: pending → funded → released / refunded
#
# DB 表 (ZiPing migration):
#   escrow_accounts  — 用戶餘額追蹤
#   transactions     — 每筆交易紀錄
#
# 雙模式: 有 Supabase → DB  |  沒有 → in-memory
# ============================================================

import uuid
import logging
from datetime import datetime, timezone
from typing import Optional

from core.database import supabase, is_connected
from core.errors import NotFoundError, ForbiddenError, StateConflictError
from services import audit

logger = logging.getLogger(__name__)


# ── In-memory fallback ───────────────────────────────────────

_escrow_store: dict[str, dict] = {}


# ── Helpers ──────────────────────────────────────────────────

def _gen_id(prefix: str) -> str:
    return f"{prefix}_{uuid.uuid4().hex[:12]}"


def _now() -> str:
    return datetime.now(timezone.utc).isoformat()


def _db() -> bool:
    return is_connected()


def _gen_txn_number() -> str:
    return f"TXN-{datetime.now(timezone.utc).strftime('%Y%m%d')}-{uuid.uuid4().hex[:8].upper()}"


# ── escrow_accounts helper ───────────────────────────────────

async def _ensure_escrow_account(user_id: str) -> dict:
    """確保用戶有 escrow_account，沒有就建一個"""
    if not _db():
        return {}

    resp = supabase.table("escrow_accounts") \
        .select("*") \
        .eq("user_id", user_id) \
        .execute()

    if resp.data:
        return resp.data[0]

    # 建立新帳戶
    new_account = {
        "user_id": user_id,
        "balance": 0,
        "available_balance": 0,
        "pending_release": 0,
        "pending_receive": 0,
        "total_deposited": 0,
        "total_released": 0,
        "total_received": 0,
        "total_withdrawn": 0,
    }
    resp = supabase.table("escrow_accounts").insert(new_account).execute()
    logger.info(f"[Escrow] Created escrow account for user {user_id}")
    return resp.data[0] if resp.data else new_account


# ── transactions helper ──────────────────────────────────────

async def _create_transaction(
    user_id: str,
    txn_type: str,
    amount: int,
    status: str = "pending",
    description: str = "",
    project_id: str = None,
    milestone_id: str = None,
    counterparty_id: str = None,
    metadata: dict = None,
) -> dict:
    """寫入 transactions 表"""
    if not _db():
        return {"id": _gen_id("txn"), "status": status}

    row = {
        "transaction_number": _gen_txn_number(),
        "user_id": user_id,
        "type": txn_type,
        "amount": amount,
        "fee": 0,
        "net_amount": amount,
        "status": status,
        "description": description,
        "related_project_id": project_id,
        "related_milestone_id": milestone_id,
        "counterparty_id": counterparty_id,
        "metadata": metadata or {},
    }

    resp = supabase.table("transactions").insert(row).execute()
    if resp.data:
        logger.info(f"[Escrow] Transaction created: {resp.data[0]['id']} ({txn_type})")
        return resp.data[0]
    return row


async def _update_transaction_status(txn_id: str, status: str) -> None:
    """更新 transaction 狀態"""
    if not _db():
        return
    update_data = {"status": status}
    if status == "completed":
        update_data["completed_at"] = _now()
    supabase.table("transactions").update(update_data).eq("id", txn_id).execute()


# ── 入金 (Fund) ──────────────────────────────────────────────

async def create_checkout(milestone_id: str, user_id: str, amount: float) -> dict:
    """
    建立 Checkout Session 進行入金

    前置: 里程碑 pending, user 是業主
    後置: 回傳 checkout_url, 建立 escrow transaction (pending)

    Phase 0: mock checkout URL
    Phase 1: 真的打 Stripe/藍新 API
    """
    session_id = f"cs_mock_{uuid.uuid4().hex[:8]}"
    int_amount = int(amount)

    if _db():
        # 確保用戶有 escrow 帳戶
        await _ensure_escrow_account(user_id)

        # 建立 escrow transaction (pending)
        txn = await _create_transaction(
            user_id=user_id,
            txn_type="escrow",
            amount=int_amount,
            status="pending",
            description=f"里程碑入金 - {milestone_id}",
            milestone_id=milestone_id,
            metadata={"stripe_session_id": session_id},
        )
        escrow_id = txn["id"]
    else:
        escrow_id = _gen_id("esc")
        record = {
            "id": escrow_id,
            "milestone_id": milestone_id,
            "payer_id": user_id,
            "amount": amount,
            "currency": "USD",
            "status": "pending",
            "stripe_session_id": session_id,
            "checkout_url": f"https://checkout.stripe.com/pay/{session_id}",
            "created_at": _now(),
            "funded_at": None,
            "released_at": None,
            "refunded_at": None,
        }
        _escrow_store[escrow_id] = record

    await audit.log_action("system", user_id, "escrow.checkout_created", {
        "escrow_id": escrow_id,
        "milestone_id": milestone_id,
        "amount": int_amount,
        "session_id": session_id,
    })

    logger.info(f"[Escrow] ✅ Checkout created: {escrow_id} for milestone {milestone_id}")

    return {
        "escrow_id": escrow_id,
        "checkout_url": f"https://checkout.stripe.com/pay/{session_id}",
        "session_id": session_id,
        "amount": amount,
        "expires_at": _now(),
    }


# ── 確認入金 (由 Webhook 呼叫) ───────────────────────────────

async def confirm_funded(escrow_id: str, stripe_payment_intent: str = "") -> dict:
    """Webhook 確認付款成功 → 標記為 funded"""

    if _db():
        # 更新 transaction 狀態
        await _update_transaction_status(escrow_id, "completed")

        # 查詢 transaction 取得金額和用戶
        resp = supabase.table("transactions") \
            .select("*") \
            .eq("id", escrow_id) \
            .execute()
        if not resp.data:
            raise NotFoundError("Escrow transaction")
        txn = resp.data[0]

        # 更新 escrow_account 餘額
        account = await _ensure_escrow_account(txn["user_id"])
        supabase.table("escrow_accounts") \
            .update({
                "balance": account["balance"] + txn["amount"],
                "total_deposited": account["total_deposited"] + txn["amount"],
            }) \
            .eq("user_id", txn["user_id"]) \
            .execute()

        await audit.log_action("system", txn["user_id"], "escrow.funded", {
            "escrow_id": escrow_id,
            "milestone_id": txn.get("related_milestone_id"),
            "amount": txn["amount"],
            "payment_intent": stripe_payment_intent,
        })

        logger.info(f"[Escrow] ✅ Funded: {escrow_id}")
        return txn
    else:
        record = _escrow_store.get(escrow_id)
        if not record:
            raise NotFoundError("Escrow record")
        if record["status"] != "pending":
            return record  # 冪等

        record["status"] = "funded"
        record["funded_at"] = _now()
        record["stripe_payment_intent"] = stripe_payment_intent

        await audit.log_action("system", record["payer_id"], "escrow.funded", {
            "escrow_id": escrow_id,
            "milestone_id": record["milestone_id"],
            "amount": record["amount"],
            "payment_intent": stripe_payment_intent,
        })

        logger.info(f"[Escrow] ✅ Funded: {escrow_id}")
        return record


# ── 釋放款項 (Release) ───────────────────────────────────────

async def release(escrow_id: str, user_id: str) -> dict:
    """
    業主驗收通過 → 釋放款項給接案者

    前置: escrow status = funded
    後置: 建立 release + receive transactions, 更新餘額
    """
    transfer_id = f"tr_mock_{uuid.uuid4().hex[:8]}"

    if _db():
        # 查原始 escrow transaction
        resp = supabase.table("transactions") \
            .select("*") \
            .eq("id", escrow_id) \
            .execute()
        if not resp.data:
            raise NotFoundError("Escrow transaction")
        escrow_txn = resp.data[0]

        if escrow_txn["status"] != "completed":
            raise StateConflictError(
                f"Cannot release escrow in '{escrow_txn['status']}' status")

        amount = escrow_txn["amount"]
        milestone_id = escrow_txn.get("related_milestone_id")
        payer_id = escrow_txn["user_id"]

        # 建立 release transaction (業主出帳)
        await _create_transaction(
            user_id=payer_id,
            txn_type="release",
            amount=amount,
            status="completed",
            description=f"里程碑放款 - {milestone_id}",
            milestone_id=milestone_id,
            metadata={"transfer_id": transfer_id, "original_escrow_id": escrow_id},
        )

        # 更新業主 escrow_account
        payer_account = await _ensure_escrow_account(payer_id)
        supabase.table("escrow_accounts") \
            .update({
                "balance": max(0, payer_account["balance"] - amount),
                "total_released": payer_account["total_released"] + amount,
            }) \
            .eq("user_id", payer_id) \
            .execute()

        await audit.log_action("system", user_id, "escrow.released", {
            "escrow_id": escrow_id,
            "milestone_id": milestone_id,
            "amount": amount,
            "transfer_id": transfer_id,
        })

        logger.info(f"[Escrow] ✅ Released: {escrow_id} → {transfer_id}")

        return {
            "escrow_id": escrow_id,
            "status": "released",
            "transfer": {
                "stripe_transfer_id": transfer_id,
                "amount": amount,
                "currency": "TWD",
                "initiated_at": _now(),
            },
        }
    else:
        record = _escrow_store.get(escrow_id)
        if not record:
            raise NotFoundError("Escrow record")
        if record["status"] != "funded":
            raise StateConflictError(
                f"Cannot release escrow in '{record['status']}' status")

        record["status"] = "released"
        record["released_at"] = _now()
        record["stripe_transfer_id"] = transfer_id

        await audit.log_action("system", user_id, "escrow.released", {
            "escrow_id": escrow_id,
            "milestone_id": record["milestone_id"],
            "amount": record["amount"],
            "transfer_id": transfer_id,
        })

        logger.info(f"[Escrow] ✅ Released: {escrow_id} → {transfer_id}")

        return {
            "escrow_id": escrow_id,
            "status": "released",
            "transfer": {
                "stripe_transfer_id": transfer_id,
                "amount": record["amount"],
                "currency": record["currency"],
                "initiated_at": record["released_at"],
            },
        }


# ── 退款 (Refund) ────────────────────────────────────────────

async def refund(escrow_id: str, user_id: str, reason: str = "") -> dict:
    """爭議後退款給業主"""
    refund_id = f"re_mock_{uuid.uuid4().hex[:8]}"

    if _db():
        resp = supabase.table("transactions") \
            .select("*") \
            .eq("id", escrow_id) \
            .execute()
        if not resp.data:
            raise NotFoundError("Escrow transaction")
        escrow_txn = resp.data[0]

        if escrow_txn["status"] != "completed":
            raise StateConflictError(
                f"Cannot refund escrow in '{escrow_txn['status']}' status")

        amount = escrow_txn["amount"]
        payer_id = escrow_txn["user_id"]
        milestone_id = escrow_txn.get("related_milestone_id")

        # 建立 refund transaction
        await _create_transaction(
            user_id=payer_id,
            txn_type="refund",
            amount=amount,
            status="completed",
            description=f"里程碑退款 - {reason}" if reason else f"里程碑退款 - {milestone_id}",
            milestone_id=milestone_id,
            metadata={"refund_id": refund_id, "original_escrow_id": escrow_id, "reason": reason},
        )

        # 更新 escrow_account (餘額扣回)
        payer_account = await _ensure_escrow_account(payer_id)
        supabase.table("escrow_accounts") \
            .update({
                "balance": max(0, payer_account["balance"] - amount),
            }) \
            .eq("user_id", payer_id) \
            .execute()

        await audit.log_action("system", user_id, "escrow.refunded", {
            "escrow_id": escrow_id,
            "milestone_id": milestone_id,
            "amount": amount,
            "refund_id": refund_id,
            "reason": reason,
        })

        logger.info(f"[Escrow] ✅ Refunded: {escrow_id}")

        return {
            "escrow_id": escrow_id,
            "status": "refunded",
            "refund_id": refund_id,
            "amount": amount,
            "reason": reason,
        }
    else:
        record = _escrow_store.get(escrow_id)
        if not record:
            raise NotFoundError("Escrow record")
        if record["status"] != "funded":
            raise StateConflictError(
                f"Cannot refund escrow in '{record['status']}' status")

        record["status"] = "refunded"
        record["refunded_at"] = _now()
        record["stripe_refund_id"] = refund_id

        await audit.log_action("system", user_id, "escrow.refunded", {
            "escrow_id": escrow_id,
            "milestone_id": record["milestone_id"],
            "amount": record["amount"],
            "refund_id": refund_id,
            "reason": reason,
        })

        logger.info(f"[Escrow] ✅ Refunded: {escrow_id}")

        return {
            "escrow_id": escrow_id,
            "status": "refunded",
            "refund_id": refund_id,
            "amount": record["amount"],
            "reason": reason,
        }


# ── 查詢 ─────────────────────────────────────────────────────

async def get_by_id(escrow_id: str) -> Optional[dict]:
    if _db():
        resp = supabase.table("transactions") \
            .select("*") \
            .eq("id", escrow_id) \
            .execute()
        return resp.data[0] if resp.data else None
    return _escrow_store.get(escrow_id)


async def get_by_milestone(milestone_id: str) -> Optional[dict]:
    if _db():
        resp = supabase.table("transactions") \
            .select("*") \
            .eq("related_milestone_id", milestone_id) \
            .eq("type", "escrow") \
            .order("created_at", desc=True) \
            .limit(1) \
            .execute()
        return resp.data[0] if resp.data else None
    for r in _escrow_store.values():
        if r["milestone_id"] == milestone_id:
            return r
    return None


async def get_balance(user_id: str) -> dict:
    """查詢用戶的託管餘額"""
    if _db():
        account = await _ensure_escrow_account(user_id)
        return {
            "user_id": user_id,
            "balance": account.get("balance", 0),
            "available_balance": account.get("available_balance", 0),
            "total_deposited": account.get("total_deposited", 0),
            "total_released": account.get("total_released", 0),
            "total_received": account.get("total_received", 0),
            "total_withdrawn": account.get("total_withdrawn", 0),
            "currency": "TWD",
        }
    else:
        funded = sum(r["amount"] for r in _escrow_store.values()
                     if r["payer_id"] == user_id and r["status"] == "funded")
        released = sum(r["amount"] for r in _escrow_store.values()
                       if r["payer_id"] == user_id and r["status"] == "released")
        return {
            "user_id": user_id,
            "balance": funded,
            "available_balance": funded,
            "total_deposited": funded + released,
            "total_released": released,
            "total_received": 0,
            "total_withdrawn": 0,
            "currency": "USD",
        }


async def get_transactions(user_id: str, limit: int = 20, offset: int = 0) -> dict:
    """查詢用戶的交易紀錄"""
    if _db():
        resp = supabase.table("transactions") \
            .select("*") \
            .eq("user_id", user_id) \
            .order("created_at", desc=True) \
            .range(offset, offset + limit - 1) \
            .execute()
        return {"data": resp.data or [], "total": len(resp.data or [])}
    else:
        items = [r for r in _escrow_store.values() if r["payer_id"] == user_id]
        items.sort(key=lambda x: x["created_at"], reverse=True)
        return {"data": items[offset:offset + limit], "total": len(items)}


# ── Test utilities ───────────────────────────────────────────

def _clear():
    _escrow_store.clear()
