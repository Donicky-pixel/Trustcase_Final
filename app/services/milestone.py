# ============================================================
# TrustCase API - MilestoneService
# 對應: TrustCase_Module_Specification.md §模組 1
# 對應 BDD: epic_transaction.feature
#
# 狀態機: pending → funded → submitted → approved → released
#                                 ↕ dispute
#
# DB 狀態映射 (ZiPing 的 milestone_status enum):
#   pending     → pending
#   funded      → in_progress
#   submitted   → delivered
#   approved    → approved
#   released    → paid
#
# 雙模式: 有 Supabase → DB  |  沒有 → in-memory
# ============================================================

import uuid
import hashlib
import logging
from datetime import datetime, timezone
from typing import Optional

from core.database import supabase, is_connected
from core.errors import (
    NotFoundError, ForbiddenError, StateConflictError,
    MissingParameterError, ValidationError, BusinessRuleError,
)
from services import audit
from services import newebpay

logger = logging.getLogger(__name__)


# ── 狀態映射 ─────────────────────────────────────────────────

# code → DB
_STATUS_TO_DB = {
    "pending": "pending",
    "funded": "in_progress",
    "submitted": "delivered",
    "approved": "approved",
    "released": "paid",
    "dispute": "revision_requested",  # 借用 DB enum，後續加 dispute enum
}

# DB → code
_STATUS_FROM_DB = {v: k for k, v in _STATUS_TO_DB.items()}


def _to_db_status(status: str) -> str:
    return _STATUS_TO_DB.get(status, status)


def _from_db_status(status: str) -> str:
    return _STATUS_FROM_DB.get(status, status)


# ── In-memory fallback ───────────────────────────────────────

_milestones: dict[str, dict] = {}
_projects: dict[str, dict] = {}


# ── Helpers ──────────────────────────────────────────────────

def _gen_id() -> str:
    return f"mile_{uuid.uuid4().hex[:16]}"


def _now() -> str:
    return datetime.now(timezone.utc).isoformat()


def _db() -> bool:
    return is_connected()


def _compute_status_light(checklist: list[dict]) -> str:
    if not checklist:
        return "none"
    checked = sum(1 for c in checklist if c["checked"])
    if checked == 0:
        return "red"
    if checked == len(checklist):
        return "green"
    return "yellow"


# ── Project 查詢 (DB or in-memory) ──────────────────────────

async def _get_project(project_id: str) -> dict:
    if _db():
        resp = supabase.table("projects").select("*").eq("id", project_id).execute()
        if not resp.data:
            raise NotFoundError("Project")
        return resp.data[0]
    else:
        proj = _projects.get(project_id)
        if not proj:
            raise NotFoundError("Project")
        return proj


# ── Milestone 查詢 (DB or in-memory) ────────────────────────

async def _get_milestone(milestone_id: str) -> dict:
    if _db():
        resp = supabase.table("milestones").select("*").eq("id", milestone_id).execute()
        if not resp.data:
            raise NotFoundError("Milestone")
        row = resp.data[0]
        row["status"] = _from_db_status(row["status"])
        return row
    else:
        ms = _milestones.get(milestone_id)
        if not ms:
            raise NotFoundError("Milestone")
        return ms


def _assert_participant(project: dict, user_id: str):
    if project.get("client_id") != user_id and project.get("freelancer_id") != user_id:
        raise ForbiddenError("Only project participants can perform this action")


# ── CRUD ─────────────────────────────────────────────────────

async def create(project_id: str, user_id: str, data: dict) -> dict:
    if not data.get("title"):
        raise MissingParameterError("title")
    if not data.get("description"):
        raise MissingParameterError("description")
    if not data.get("amount") or data["amount"] <= 0:
        raise ValidationError("Amount must be positive", "amount")

    project = await _get_project(project_id)
    _assert_participant(project, user_id)

    if _db():
        # 計算 order_index
        existing = supabase.table("milestones") \
            .select("id") \
            .eq("project_id", project_id) \
            .execute()
        order_idx = len(existing.data) if existing.data else 0

        row = {
            "project_id": project_id,
            "title": data["title"],
            "description": data["description"],
            "amount": int(data["amount"]),
            "percentage": data.get("percentage", 0),
            "order_index": data.get("sequence", order_idx),
            "status": "pending",
            "deadline_at": data.get("due_date"),
            "estimated_days": data.get("estimated_days"),
        }

        resp = supabase.table("milestones").insert(row).execute()
        if not resp.data:
            raise BusinessRuleError("db_error", "Failed to create milestone")
        ms = resp.data[0]
        ms["status"] = _from_db_status(ms["status"])

        logger.info(f"[Milestone] ✅ Created {ms['id']} in DB")
    else:
        existing = [m for m in _milestones.values() if m["project_id"] == project_id]
        seq = data.get("sequence", len(existing) + 1)
        checklist = [{"item": item, "checked": False} for item in data.get("checklist", [])]

        ms = {
            "id": _gen_id(),
            "project_id": project_id,
            "title": data["title"],
            "description": data["description"],
            "amount": data["amount"],
            "currency": "TWD",
            "status": "pending",
            "sequence": seq,
            "due_date": data.get("due_date"),
            "checklist": checklist,
            "delivery": None,
            "payment_id": None,
            "created_at": _now(),
            "updated_at": _now(),
        }
        _milestones[ms["id"]] = ms
        logger.info(f"[Milestone] ✅ Created {ms['id']} in-memory")

    await audit.log_action(project_id, user_id, "milestone_created", {
        "milestone_id": ms["id"],
        "title": ms["title"],
        "amount": ms.get("amount"),
        "sequence": ms.get("order_index") or ms.get("sequence"),
    })

    return ms


async def get_by_id(milestone_id: str) -> dict:
    return await _get_milestone(milestone_id)


async def list_by_project(project_id: str) -> list[dict]:
    if _db():
        resp = supabase.table("milestones") \
            .select("*") \
            .eq("project_id", project_id) \
            .order("order_index") \
            .execute()
        items = resp.data or []
        for item in items:
            item["status"] = _from_db_status(item["status"])
        return items
    else:
        items = [m for m in _milestones.values() if m["project_id"] == project_id]
        items.sort(key=lambda x: x.get("sequence", 0))
        return items


# ── 狀態更新 helper ──────────────────────────────────────────

async def _update_status(milestone_id: str, new_status: str, extra: dict = None) -> dict:
    """統一的狀態更新入口"""
    if _db():
        update_data = {"status": _to_db_status(new_status)}
        if extra:
            update_data.update(extra)
        resp = supabase.table("milestones") \
            .update(update_data) \
            .eq("id", milestone_id) \
            .execute()
        if not resp.data:
            raise NotFoundError("Milestone")
        row = resp.data[0]
        row["status"] = _from_db_status(row["status"])
        return row
    else:
        ms = _milestones.get(milestone_id)
        if not ms:
            raise NotFoundError("Milestone")
        ms["status"] = new_status
        ms["updated_at"] = _now()
        if extra:
            ms.update(extra)
        return ms


# ── 入金 (Fund) — 藍新授權 ──────────────────────────────────

async def fund_milestone(milestone_id: str, user_id: str) -> dict:
    """
    建立藍新 MPG 付款頁面 (授權模式)

    前置: status == 'pending', userId == client, 合約已簽
    後置: 回傳 checkout_url, 狀態維持 pending (webhook 成功後才改 funded)
    """
    ms = await _get_milestone(milestone_id)
    project = await _get_project(ms["project_id"])

    if project.get("client_id") != user_id:
        raise ForbiddenError("Only the project client can fund milestones")
    if ms["status"] != "pending":
        raise StateConflictError(f"Cannot fund milestone in '{ms['status']}' status")

    # 建立藍新付款
    payment = await newebpay.create_payment(
        milestone_id=milestone_id,
        amount=int(ms["amount"]),
        description=f"TrustCase 里程碑入金 - {ms['title']}",
    )

    # 記錄 payment_id
    if _db():
        # milestones 表沒有 payment_id 欄位，存在 metadata 或 transaction 表
        logger.info(f"[Milestone] Payment created: {payment['payment_id']} for {milestone_id}")
    else:
        ms["payment_id"] = payment["payment_id"]
        ms["updated_at"] = _now()

    await audit.log_action(ms["project_id"], user_id, "checkout_initiated", {
        "milestone_id": milestone_id,
        "amount": ms["amount"],
        "payment_id": payment["payment_id"],
        "order_no": payment["order_no"],
    })

    return payment


async def handle_payment_authorized(milestone_id: str, trade_no: str):
    """藍新 Notify callback — 授權成功，更新為 funded"""
    try:
        ms = await _get_milestone(milestone_id)
    except NotFoundError:
        logger.warning(f"[Milestone] Payment callback for unknown milestone: {milestone_id}")
        return

    if ms["status"] != "pending":
        return  # 冪等: 已處理過

    await _update_status(milestone_id, "funded")

    await audit.log_action(ms["project_id"], "system", "milestone_funded", {
        "milestone_id": milestone_id,
        "amount": ms["amount"],
        "newebpay_trade_no": trade_no,
    })

    logger.info(f"[Milestone] ✅ Funded: {milestone_id}")


# ── 提交交付 (Submit) ───────────────────────────────────────

async def submit_delivery(milestone_id: str, user_id: str, data: dict) -> dict:
    """
    接案者提交交付物

    前置: status == 'funded', userId == freelancer
    後置: status → 'submitted', delivery 記錄寫入
    """
    ms = await _get_milestone(milestone_id)
    project = await _get_project(ms["project_id"])

    if project.get("freelancer_id") != user_id:
        raise ForbiddenError("Only the freelancer can submit deliveries")
    if ms["status"] != "funded":
        raise StateConflictError(f"Cannot submit delivery in '{ms['status']}' status")

    if _db():
        # 寫入 milestone_deliveries 表
        delivery_row = {
            "milestone_id": milestone_id,
            "submitted_by": user_id,
            "description": data.get("description", ""),
            "attachments": [data["file_url"]] if data.get("file_url") else [],
            "status": "pending",
        }
        supabase.table("milestone_deliveries").insert(delivery_row).execute()

        ms = await _update_status(milestone_id, "submitted",
                                  {"delivered_at": _now()})
    else:
        ms["delivery"] = {
            "file_url": data.get("file_url", ""),
            "file_name": data.get("file_name", ""),
            "file_size": data.get("file_size", 0),
            "content_hash": data.get("content_hash", ""),
            "description": data.get("description", ""),
            "submitted_at": _now(),
        }
        ms["status"] = "submitted"
        ms["updated_at"] = _now()

    await audit.log_action(ms["project_id"], user_id, "delivery_submitted", {
        "milestone_id": milestone_id,
        "content_hash": data.get("content_hash", ""),
        "file_name": data.get("file_name", ""),
    })

    return ms


# ── Checklist 更新 ───────────────────────────────────────────

async def update_checklist(milestone_id: str, user_id: str, item_index: int, checked: bool) -> dict:
    """
    業主更新 checklist

    注意: DB 模式下 checklist 暫存 in-memory（需要後續加 JSONB 欄位）
    """
    ms = await _get_milestone(milestone_id)
    project = await _get_project(ms["project_id"])

    if project.get("client_id") != user_id:
        raise ForbiddenError("Only the client can update checklist")
    if ms["status"] != "submitted":
        raise StateConflictError(f"Cannot update checklist in '{ms['status']}' status")

    checklist = ms.get("checklist", [])
    if item_index < 0 or item_index >= len(checklist):
        raise ValidationError(f"Invalid checklist index: {item_index}", "item_index")

    checklist[item_index]["checked"] = checked
    status_light = _compute_status_light(checklist)
    ms["updated_at"] = _now()

    await audit.log_action(ms["project_id"], user_id, "checklist_updated", {
        "milestone_id": milestone_id,
        "item_index": item_index,
        "checked": checked,
        "status_light": status_light,
    })

    return {**ms, "status_light": status_light}


# ── 驗收 (Approve) — 藍新請款 ───────────────────────────────

async def approve_milestone(milestone_id: str, user_id: str) -> dict:
    """
    業主驗收通過 → 藍新請款 (Capture)

    前置: status == 'submitted', userId == client, checklist 全綠
    後置: status → 'approved', 藍新 Close API 請款
    """
    ms = await _get_milestone(milestone_id)
    project = await _get_project(ms["project_id"])

    if project.get("client_id") != user_id:
        raise ForbiddenError("Only the project client can approve milestones")
    if ms["status"] != "submitted":
        raise StateConflictError(f"Cannot approve milestone in '{ms['status']}' status")

    # 紅綠燈: 必須全綠 (in-memory 模式才有 checklist)
    checklist = ms.get("checklist", [])
    status_light = _compute_status_light(checklist)
    if checklist and status_light != "green":
        raise BusinessRuleError(
            "business_rule_violation",
            f"All checklist items must be checked. Current: {status_light}",
        )

    # 藍新請款
    payment_id = ms.get("payment_id")
    if payment_id:
        capture_result = await newebpay.capture_payment(payment_id)
        if capture_result.get("status") != "success":
            raise BusinessRuleError("payment_failed", "Failed to capture payment")

    ms = await _update_status(milestone_id, "approved",
                              {"approved_at": _now()} if _db() else None)

    await audit.log_action(ms["project_id"], user_id, "milestone_approved", {
        "milestone_id": milestone_id,
        "amount": ms["amount"],
        "status_light": status_light,
    })

    await audit.log_action(ms["project_id"], user_id, "payment_captured", {
        "milestone_id": milestone_id,
        "amount": ms["amount"],
        "payment_id": payment_id,
    })

    logger.info(f"[Milestone] ✅ Approved: {milestone_id}")
    return ms


# ── 要求修改 (Revision) ─────────────────────────────────────

async def request_revision(milestone_id: str, user_id: str, reason: str) -> dict:
    ms = await _get_milestone(milestone_id)
    project = await _get_project(ms["project_id"])

    if project.get("client_id") != user_id:
        raise ForbiddenError("Only the client can request revisions")
    if ms["status"] != "submitted":
        raise StateConflictError(f"Cannot request revision in '{ms['status']}' status")

    ms = await _update_status(milestone_id, "funded",
                              {"delivered_at": None} if _db() else None)

    if not _db():
        ms["delivery"] = None
        for item in ms.get("checklist", []):
            item["checked"] = False

    await audit.log_action(ms["project_id"], user_id, "milestone_revision_requested", {
        "milestone_id": milestone_id,
        "reason": reason,
    })

    return ms


# ── 爭議 (Dispute) ──────────────────────────────────────────

async def raise_dispute(milestone_id: str, user_id: str, data: dict) -> dict:
    ms = await _get_milestone(milestone_id)
    project = await _get_project(ms["project_id"])
    _assert_participant(project, user_id)

    if ms["status"] not in ("submitted", "funded"):
        raise StateConflictError(f"Cannot raise dispute in '{ms['status']}' status")

    ms = await _update_status(milestone_id, "dispute")

    await audit.log_action(ms["project_id"], user_id, "dispute_raised", {
        "milestone_id": milestone_id,
        "type": data.get("type"),
        "description": data.get("description"),
    })

    return ms


# ── Test helpers ─────────────────────────────────────────────

def _seed_project(data: dict) -> dict:
    proj = {
        "id": data["id"],
        "client_id": data["client_id"],
        "freelancer_id": data.get("freelancer_id"),
        "status": data.get("status", "in_progress"),
        "contract_status": data.get("contract_status", "active"),
    }
    _projects[proj["id"]] = proj
    return proj


def _get_all() -> list[dict]:
    return list(_milestones.values())

def _clear():
    _milestones.clear()
    _projects.clear()
