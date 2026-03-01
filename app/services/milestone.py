# ============================================================
# TrustCase API - MilestoneService
# 對應: TrustCase_Module_Specification.md §模組 1
# 對應 BDD: epic_transaction.feature
#
# 狀態機: pending → funded → submitted → approved → released
#                                 ↕ dispute
#
# 金流: 藍新 MPG (授權+請款)
# Phase 0: In-memory  |  Phase 1: Prisma/SQLAlchemy + NewebPay
# ============================================================

import uuid
import hashlib
from datetime import datetime, timezone
from typing import Optional

from core.errors import (
    NotFoundError, ForbiddenError, StateConflictError,
    MissingParameterError, ValidationError, BusinessRuleError,
)
from services import audit
from services import newebpay


# ── In-memory stores (Phase 0) ───────────────────────────────

_milestones: dict[str, dict] = {}
_projects: dict[str, dict] = {}


def _gen_id() -> str:
    return f"mile_{uuid.uuid4().hex[:16]}"


def _now() -> str:
    return datetime.now(timezone.utc).isoformat()


def _get_project_or_throw(project_id: str) -> dict:
    project = _projects.get(project_id)
    if not project:
        raise NotFoundError("Project")
    return project


def _get_milestone_or_throw(milestone_id: str) -> dict:
    ms = _milestones.get(milestone_id)
    if not ms:
        raise NotFoundError("Milestone")
    return ms


def _assert_participant(project: dict, user_id: str):
    if project["client_id"] != user_id and project.get("freelancer_id") != user_id:
        raise ForbiddenError("Only project participants can perform this action")


def _compute_status_light(checklist: list[dict]) -> str:
    if not checklist:
        return "none"
    checked = sum(1 for c in checklist if c["checked"])
    if checked == 0:
        return "red"
    if checked == len(checklist):
        return "green"
    return "yellow"


# ── CRUD ─────────────────────────────────────────────────────

async def create(project_id: str, user_id: str, data: dict) -> dict:
    if not data.get("title"):
        raise MissingParameterError("title")
    if not data.get("description"):
        raise MissingParameterError("description")
    if not data.get("amount") or data["amount"] <= 0:
        raise ValidationError("Amount must be positive", "amount")

    project = _get_project_or_throw(project_id)
    _assert_participant(project, user_id)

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

    await audit.log_action(project_id, user_id, "milestone_created", {
        "milestone_id": ms["id"],
        "title": ms["title"],
        "amount": ms["amount"],
        "sequence": seq,
    })

    return ms


async def get_by_id(milestone_id: str) -> dict:
    return _get_milestone_or_throw(milestone_id)


async def list_by_project(project_id: str) -> list[dict]:
    items = [m for m in _milestones.values() if m["project_id"] == project_id]
    items.sort(key=lambda x: x["sequence"])
    return items


# ── 入金 (Fund) — 藍新授權 ──────────────────────────────────

async def fund_milestone(milestone_id: str, user_id: str) -> dict:
    """
    建立藍新 MPG 付款頁面 (授權模式)

    前置:
      1. 里程碑 status == 'pending'
      2. userId == client_id
      3. 合約已簽署 (contract_status == 'active')

    後置:
      1. 返回 checkout_url
      2. 審計: checkout_initiated
      3. 狀態維持 pending (webhook 成功後才改 funded)
    """
    ms = _get_milestone_or_throw(milestone_id)
    project = _get_project_or_throw(ms["project_id"])

    if project["client_id"] != user_id:
        raise ForbiddenError("Only the project client can fund milestones")
    if ms["status"] != "pending":
        raise StateConflictError(f"Cannot fund milestone in '{ms['status']}' status")
    if project.get("contract_status") != "active":
        raise BusinessRuleError("contract_not_signed", "Contract must be signed by both parties before funding")

    # 建立藍新付款
    payment = await newebpay.create_payment(
        milestone_id=milestone_id,
        amount=int(ms["amount"]),
        description=f"TrustCase 里程碑入金 - {ms['title']}",
    )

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
    """
    藍新 Notify callback — 授權成功，更新為 funded

    由 webhook route 呼叫
    """
    ms = _milestones.get(milestone_id)
    if not ms:
        return
    if ms["status"] != "pending":
        return  # 冪等: 已處理過

    ms["status"] = "funded"
    ms["updated_at"] = _now()

    await audit.log_action(ms["project_id"], "system", "milestone_funded", {
        "milestone_id": milestone_id,
        "amount": ms["amount"],
        "newebpay_trade_no": trade_no,
    })


# ── 提交交付 (Submit) ───────────────────────────────────────

async def submit_delivery(milestone_id: str, user_id: str, data: dict) -> dict:
    """
    接案者提交交付物

    前置: status == 'funded', userId == freelancer
    後置: status → 'submitted', delivery 資訊寫入, checklist 亮紅燈
    """
    ms = _get_milestone_or_throw(milestone_id)
    project = _get_project_or_throw(ms["project_id"])

    if project.get("freelancer_id") != user_id:
        raise ForbiddenError("Only the freelancer can submit deliveries")
    if ms["status"] not in ("funded",):
        raise StateConflictError(f"Cannot submit delivery in '{ms['status']}' status")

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
        "content_hash": ms["delivery"]["content_hash"],
        "file_name": ms["delivery"]["file_name"],
    })

    return ms


# ── Checklist 更新 ───────────────────────────────────────────

async def update_checklist(milestone_id: str, user_id: str, item_index: int, checked: bool) -> dict:
    ms = _get_milestone_or_throw(milestone_id)
    project = _get_project_or_throw(ms["project_id"])

    if project["client_id"] != user_id:
        raise ForbiddenError("Only the client can update checklist")
    if ms["status"] != "submitted":
        raise StateConflictError(f"Cannot update checklist in '{ms['status']}' status")
    if item_index < 0 or item_index >= len(ms["checklist"]):
        raise ValidationError(f"Invalid checklist index: {item_index}", "item_index")

    ms["checklist"][item_index]["checked"] = checked
    status_light = _compute_status_light(ms["checklist"])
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

    前置:
      1. status == 'submitted'
      2. userId == client_id
      3. checklist 全部 checked (green light)

    後置:
      1. status → 'approved'
      2. 藍新 Close API 請款
      3. 審計: milestone_approved + payment_captured
    """
    ms = _get_milestone_or_throw(milestone_id)
    project = _get_project_or_throw(ms["project_id"])

    if project["client_id"] != user_id:
        raise ForbiddenError("Only the project client can approve milestones")
    if ms["status"] != "submitted":
        raise StateConflictError(f"Cannot approve milestone in '{ms['status']}' status")

    # 紅綠燈: 必須全綠
    status_light = _compute_status_light(ms["checklist"])
    if ms["checklist"] and status_light != "green":
        raise BusinessRuleError(
            "business_rule_violation",
            f"All checklist items must be checked. Current: {status_light}",
        )

    # 藍新請款
    if ms.get("payment_id"):
        capture_result = await newebpay.capture_payment(ms["payment_id"])
        if capture_result.get("status") != "success":
            raise BusinessRuleError("payment_failed", "Failed to capture payment")

    ms["status"] = "approved"
    ms["updated_at"] = _now()

    await audit.log_action(ms["project_id"], user_id, "milestone_approved", {
        "milestone_id": milestone_id,
        "amount": ms["amount"],
        "status_light": status_light,
    })

    await audit.log_action(ms["project_id"], user_id, "payment_captured", {
        "milestone_id": milestone_id,
        "amount": ms["amount"],
        "payment_id": ms.get("payment_id"),
    })

    return ms


# ── 要求修改 (Revision) ─────────────────────────────────────

async def request_revision(milestone_id: str, user_id: str, reason: str) -> dict:
    ms = _get_milestone_or_throw(milestone_id)
    project = _get_project_or_throw(ms["project_id"])

    if project["client_id"] != user_id:
        raise ForbiddenError("Only the client can request revisions")
    if ms["status"] != "submitted":
        raise StateConflictError(f"Cannot request revision in '{ms['status']}' status")

    ms["status"] = "funded"  # 回到 funded，接案者可重新提交
    ms["delivery"] = None
    # Reset checklist
    for item in ms["checklist"]:
        item["checked"] = False
    ms["updated_at"] = _now()

    await audit.log_action(ms["project_id"], user_id, "milestone_revision_requested", {
        "milestone_id": milestone_id,
        "reason": reason,
    })

    return ms


# ── 爭議 (Dispute) ──────────────────────────────────────────

async def raise_dispute(milestone_id: str, user_id: str, data: dict) -> dict:
    ms = _get_milestone_or_throw(milestone_id)
    project = _get_project_or_throw(ms["project_id"])
    _assert_participant(project, user_id)

    if ms["status"] not in ("submitted", "funded"):
        raise StateConflictError(f"Cannot raise dispute in '{ms['status']}' status")

    ms["status"] = "dispute"
    ms["updated_at"] = _now()

    await audit.log_action(ms["project_id"], user_id, "dispute_raised", {
        "milestone_id": milestone_id,
        "type": data.get("type"),
        "description": data.get("description"),
    })

    return ms


# Test helpers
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
