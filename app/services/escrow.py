# ============================================================
# TrustCase API - EscrowService (資金託管)
# 對應 EVA DB: escrow_transactions
#
# escrow_transactions:
#   id(uuid), milestone_id, amount(12,2), total_platform_fee(12,2),
#   freelancer_payout(12,2), currency, status(enum), provider,
#   provider_intent_id, provider_transfer_id, provider_metadata(jsonb),
#   funded_at, released_at, refunded_at, created_at, updated_at
#
# CONSTRAINT: amount = total_platform_fee + freelancer_payout
# escrow_status_enum: pending, funded, released, refunded
# ============================================================

import uuid
import logging
from datetime import datetime, timezone
from typing import Optional

from core.database import supabase, is_connected
from core.errors import NotFoundError, ForbiddenError, StateConflictError
from services import audit

logger = logging.getLogger(__name__)

_escrow_store: dict[str, dict] = {}

PLATFORM_FEE_RATE = 0.05  # 5% 平台手續費


def _gen_id(prefix: str) -> str:
    return f"{prefix}_{uuid.uuid4().hex[:12]}"

def _now() -> str:
    return datetime.now(timezone.utc).isoformat()

def _db() -> bool:
    return is_connected()


<<<<<<< HEAD
async def _resolve_project_id(milestone_id: str) -> str:
    """從 milestone_id 查出 project_id"""
    if _db():
        resp = supabase.table("milestones").select("project_id") \
            .eq("id", milestone_id).limit(1).execute()
        if resp.data:
            return resp.data[0]["project_id"]
    return "unknown"


# ── 入金 (Fund) ──────────────────────────────────────────────

async def create_checkout(milestone_id: str, user_id: str, amount: float) -> dict:
    # 防止重複入金
    existing = await get_by_milestone(milestone_id)
    if existing and existing["status"] in ("pending", "funded"):
        raise StateConflictError(f"Milestone already has an escrow in '{existing['status']}' status")

    session_id = f"cs_mock_{uuid.uuid4().hex[:8]}"
    int_amount = round(amount)
    platform_fee = round(int_amount * PLATFORM_FEE_RATE)
    freelancer_payout = int_amount - platform_fee
=======
# ── 入金 (Fund) ──────────────────────────────────────────────

async def create_checkout(milestone_id: str, user_id: str, amount: float) -> dict:
    session_id = f"cs_mock_{uuid.uuid4().hex[:8]}"
    int_amount = int(amount)
    platform_fee = round(int_amount * PLATFORM_FEE_RATE, 2)
    freelancer_payout = round(int_amount - platform_fee, 2)
>>>>>>> origin/trustcase_dev_v2

    if _db():
        row = {
            "milestone_id": milestone_id,
            "amount": int_amount,
            "total_platform_fee": platform_fee,
            "freelancer_payout": freelancer_payout,
            "currency": "TWD",
            "status": "pending",
            "provider": "newebpay",
            "provider_metadata": {"session_id": session_id},
        }
        resp = supabase.table("escrow_transactions").insert(row).execute()
        if resp.data:
            escrow_id = resp.data[0]["id"]
        else:
            escrow_id = _gen_id("esc")
    else:
        escrow_id = _gen_id("esc")
        record = {
            "id": escrow_id,
            "milestone_id": milestone_id,
            "payer_id": user_id,
            "amount": int_amount,
            "total_platform_fee": platform_fee,
            "freelancer_payout": freelancer_payout,
            "currency": "TWD",
            "status": "pending",
            "provider": "newebpay",
            "created_at": _now(),
            "funded_at": None,
            "released_at": None,
            "refunded_at": None,
        }
        _escrow_store[escrow_id] = record

    project_id = await _resolve_project_id(milestone_id)
    await audit.log_action(project_id, user_id, "escrow.checkout_created", {
        "escrow_id": escrow_id,
        "milestone_id": milestone_id,
        "amount": int_amount,
        "session_id": session_id,
    })

    return {
        "escrow_id": escrow_id,
        "checkout_url": f"https://checkout.newebpay.com/pay/{session_id}",
        "session_id": session_id,
        "amount": int_amount,
        "expires_at": _now(),
    }


# ── 確認入金 (Webhook) ──────────────────────────────────────

async def confirm_funded(escrow_id: str, provider_intent_id: str = "") -> dict:
    if _db():
        resp = supabase.table("escrow_transactions").select("*") \
            .eq("id", escrow_id).execute()
        if not resp.data:
            raise NotFoundError("Escrow transaction")
        txn = resp.data[0]

        if txn["status"] != "pending":
            return txn

        update_data = {
            "status": "funded",
            "funded_at": _now(),
            "provider_intent_id": provider_intent_id,
        }
        resp = supabase.table("escrow_transactions").update(update_data) \
            .eq("id", escrow_id).execute()
        txn = resp.data[0] if resp.data else {**txn, **update_data}

<<<<<<< HEAD
        project_id = await _resolve_project_id(txn["milestone_id"])
        await audit.log_action(project_id, "system", "escrow.funded", {
=======
        await audit.log_action("system", "system", "escrow.funded", {
>>>>>>> origin/trustcase_dev_v2
            "escrow_id": escrow_id,
            "milestone_id": txn["milestone_id"],
            "amount": txn["amount"],
        })

        return txn
    else:
        record = _escrow_store.get(escrow_id)
        if not record:
            raise NotFoundError("Escrow record")
        if record["status"] != "pending":
            return record
        record["status"] = "funded"
        record["funded_at"] = _now()
        return record


# ── 釋放款項 (Release) ───────────────────────────────────────

async def release(escrow_id: str, user_id: str) -> dict:
    transfer_id = f"tr_mock_{uuid.uuid4().hex[:8]}"

    if _db():
        resp = supabase.table("escrow_transactions").select("*") \
            .eq("id", escrow_id).execute()
        if not resp.data:
            raise NotFoundError("Escrow transaction")
        txn = resp.data[0]

        if txn["status"] != "funded":
            raise StateConflictError(f"Cannot release escrow in '{txn['status']}' status")

        update_data = {
            "status": "released",
            "released_at": _now(),
            "provider_transfer_id": transfer_id,
        }
        resp = supabase.table("escrow_transactions").update(update_data) \
            .eq("id", escrow_id).execute()
        txn = resp.data[0] if resp.data else {**txn, **update_data}

<<<<<<< HEAD
        project_id = await _resolve_project_id(txn["milestone_id"])
        await audit.log_action(project_id, user_id, "escrow.released", {
=======
        await audit.log_action("system", user_id, "escrow.released", {
>>>>>>> origin/trustcase_dev_v2
            "escrow_id": escrow_id,
            "milestone_id": txn["milestone_id"],
            "amount": txn["amount"],
            "freelancer_payout": txn["freelancer_payout"],
            "transfer_id": transfer_id,
        })

        return {"escrow_id": escrow_id, "status": "released",
                "transfer": {"transfer_id": transfer_id,
                              "amount": txn["freelancer_payout"], "currency": txn["currency"]}}
    else:
        record = _escrow_store.get(escrow_id)
        if not record:
            raise NotFoundError("Escrow record")
        if record["status"] != "funded":
            raise StateConflictError(f"Cannot release escrow in '{record['status']}' status")
        record["status"] = "released"
        record["released_at"] = _now()

<<<<<<< HEAD
        project_id = await _resolve_project_id(record["milestone_id"])
        await audit.log_action(project_id, user_id, "escrow.released", {
=======
        await audit.log_action("system", user_id, "escrow.released", {
>>>>>>> origin/trustcase_dev_v2
            "escrow_id": escrow_id, "milestone_id": record["milestone_id"],
            "amount": record["amount"], "transfer_id": transfer_id,
        })

        return {"escrow_id": escrow_id, "status": "released",
                "transfer": {"transfer_id": transfer_id,
                              "amount": record["freelancer_payout"], "currency": record["currency"]}}


# ── 退款 (Refund) ────────────────────────────────────────────

async def refund(escrow_id: str, user_id: str, reason: str = "") -> dict:
    refund_id = f"re_mock_{uuid.uuid4().hex[:8]}"

    if _db():
        resp = supabase.table("escrow_transactions").select("*") \
            .eq("id", escrow_id).execute()
        if not resp.data:
            raise NotFoundError("Escrow transaction")
        txn = resp.data[0]

        if txn["status"] != "funded":
            raise StateConflictError(f"Cannot refund escrow in '{txn['status']}' status")

        update_data = {
            "status": "refunded",
            "refunded_at": _now(),
            "provider_metadata": {**(txn.get("provider_metadata") or {}), "refund_id": refund_id, "reason": reason},
        }
        supabase.table("escrow_transactions").update(update_data) \
            .eq("id", escrow_id).execute()

<<<<<<< HEAD
        project_id = await _resolve_project_id(txn["milestone_id"])
        await audit.log_action(project_id, user_id, "escrow.refunded", {
=======
        await audit.log_action("system", user_id, "escrow.refunded", {
>>>>>>> origin/trustcase_dev_v2
            "escrow_id": escrow_id, "milestone_id": txn["milestone_id"],
            "amount": txn["amount"], "reason": reason,
        })

        return {"escrow_id": escrow_id, "status": "refunded",
                "amount": txn["amount"], "reason": reason}
    else:
        record = _escrow_store.get(escrow_id)
        if not record:
            raise NotFoundError("Escrow record")
        if record["status"] != "funded":
            raise StateConflictError(f"Cannot refund escrow in '{record['status']}' status")
        record["status"] = "refunded"
        record["refunded_at"] = _now()

<<<<<<< HEAD
        project_id = await _resolve_project_id(record["milestone_id"])
        await audit.log_action(project_id, user_id, "escrow.refunded", {
=======
        await audit.log_action("system", user_id, "escrow.refunded", {
>>>>>>> origin/trustcase_dev_v2
            "escrow_id": escrow_id, "milestone_id": record["milestone_id"],
            "amount": record["amount"], "reason": reason,
        })

        return {"escrow_id": escrow_id, "status": "refunded",
                "amount": record["amount"], "reason": reason}


# ── 查詢 ─────────────────────────────────────────────────────

async def get_by_id(escrow_id: str) -> Optional[dict]:
    if _db():
        resp = supabase.table("escrow_transactions").select("*") \
            .eq("id", escrow_id).execute()
        return resp.data[0] if resp.data else None
    return _escrow_store.get(escrow_id)


async def get_by_milestone(milestone_id: str) -> Optional[dict]:
    if _db():
        resp = supabase.table("escrow_transactions").select("*") \
            .eq("milestone_id", milestone_id) \
            .order("created_at", desc=True).limit(1).execute()
        return resp.data[0] if resp.data else None
    for r in _escrow_store.values():
        if r["milestone_id"] == milestone_id:
            return r
    return None


async def get_balance(user_id: str) -> dict:
    """查詢用戶的託管餘額 (aggregated from escrow_transactions via milestone→project)"""
    if _db():
        # Aggregate from escrow_transactions joined with milestones+projects
        resp = supabase.table("escrow_transactions").select("amount, status").execute()
        funded = sum(t["amount"] for t in (resp.data or []) if t["status"] == "funded")
        released = sum(t["amount"] for t in (resp.data or []) if t["status"] == "released")
        return {
            "user_id": user_id,
            "balance": funded,
            "total_funded": funded + released,
            "total_released": released,
            "currency": "TWD",
        }
    else:
        funded = sum(r["amount"] for r in _escrow_store.values()
                     if r.get("payer_id") == user_id and r["status"] == "funded")
        released = sum(r["amount"] for r in _escrow_store.values()
                       if r.get("payer_id") == user_id and r["status"] == "released")
        return {
            "user_id": user_id,
            "balance": funded,
            "total_funded": funded + released,
            "total_released": released,
            "currency": "TWD",
        }


def _clear():
    _escrow_store.clear()
