# ============================================================
# TrustCase API - MilestoneService
# 對應 EVA DB: milestones + deliverables
#
# milestones:
#   id(uuid), project_id, seq, title, description, amount(12,2),
#   weight(0-100), status(enum), due_date, timeout_days,
#   submitted_at, accepted_at, revision_count, max_revisions,
#   created_at, updated_at
#
# milestone_status_enum:
#   pending, funded, in_progress, submitted, revision_requested,
#   accepted, released, disputed, cancelled
#
# 狀態機: pending → funded → submitted → accepted → released
#                      ↕ revision_requested    ↕ disputed
# ============================================================

import uuid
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

_milestones: dict[str, dict] = {}
_projects: dict[str, dict] = {}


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


async def _get_project(project_id: str) -> dict:
    if _db():
        resp = supabase.table("projects").select("*").eq("id", project_id).execute()
        if not resp.data:
            raise NotFoundError("Project")
        return resp.data[0]
    proj = _projects.get(project_id)
    if not proj:
        raise NotFoundError("Project")
    return proj


async def _get_milestone(milestone_id: str) -> dict:
    if _db():
        resp = supabase.table("milestones").select("*").eq("id", milestone_id).execute()
        if not resp.data:
            raise NotFoundError("Milestone")
        return resp.data[0]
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

    if data.get("amount") is not None and data["amount"] < 0:
        raise ValidationError("Milestone amount must be >= 0", "amount")

    project = await _get_project(project_id)
    _assert_participant(project, user_id)

    if _db():
        existing = supabase.table("milestones").select("seq") \
            .eq("project_id", project_id).order("seq", desc=True).limit(1).execute()
        max_seq = existing.data[0]["seq"] if existing.data else 0
        next_seq = max_seq + 1

        checklist_items = [{"item": item, "checked": False} for item in data.get("checklist", [])]
        row = {
            "project_id": project_id,
            "seq": next_seq,
            "title": data["title"],
            "description": data.get("description", ""),
            "amount": float(data.get("amount", 0)),
            "weight": data.get("weight", data.get("percentage", 0)),
            "status": "pending",
            "due_date": data.get("due_date"),
            "timeout_days": data.get("timeout_days", data.get("estimated_days")),
        }

        # checklist 欄位可能尚未建立，先嘗試包含再 fallback
        try:
            row_with_cl = {**row, "checklist": checklist_items}
            resp = supabase.table("milestones").insert(row_with_cl).execute()
        except Exception:
            resp = supabase.table("milestones").insert(row).execute()
        if not resp.data:
            raise BusinessRuleError("db_error", "Failed to create milestone")
        ms = resp.data[0]
        logger.info(f"[Milestone] ✅ Created {ms['id']} in DB")
    else:
        existing = [m for m in _milestones.values() if m["project_id"] == project_id]
        seq = data.get("sequence", len(existing) + 1)
        checklist = [{"item": item, "checked": False} for item in data.get("checklist", [])]
        ms = {
            "id": _gen_id(),
            "project_id": project_id,
            "seq": seq,
            "title": data["title"],
            "description": data.get("description", ""),
            "amount": data["amount"],
            "weight": data.get("weight", 0),
            "status": "pending",
            "due_date": data.get("due_date"),
            "revision_count": 0,
            "max_revisions": 3,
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
        "amount": ms.get("amount"),
        "seq": ms.get("seq"),
    })

    return ms


async def get_by_id(milestone_id: str) -> dict:
    return await _get_milestone(milestone_id)


async def list_by_project(project_id: str) -> list[dict]:
    if _db():
        resp = supabase.table("milestones").select("*") \
            .eq("project_id", project_id).order("seq").execute()
        return resp.data or []
    items = [m for m in _milestones.values() if m["project_id"] == project_id]
    items.sort(key=lambda x: x.get("seq", 0))
    return items


async def update(milestone_id: str, user_id: str, data: dict) -> dict:
    """編輯里程碑基本欄位（僅 pending 狀態可編輯）"""
    ms = await _get_milestone(milestone_id)
    project = await _get_project(ms["project_id"])
    _assert_participant(project, user_id)

    if ms["status"] != "pending":
        raise StateConflictError(f"Cannot edit milestone in '{ms['status']}' status (only 'pending' allowed)")

    allowed_fields = {"title", "description", "amount", "weight", "due_date", "timeout_days", "seq"}
    update_data = {k: v for k, v in data.items() if k in allowed_fields and v is not None}

    if not update_data:
        return ms

    if "amount" in update_data:
        update_data["amount"] = float(update_data["amount"])

    if _db():
        resp = supabase.table("milestones").update(update_data) \
            .eq("id", milestone_id).execute()
        if not resp.data:
            raise NotFoundError("Milestone")
        ms = resp.data[0]
    else:
        ms.update(update_data)
        ms["updated_at"] = _now()

    await audit.log_action(ms["project_id"], user_id, "milestone_updated", {
        "milestone_id": milestone_id,
        "updated_fields": list(update_data.keys()),
    })
    return ms


async def delete(milestone_id: str, user_id: str) -> dict:
    """刪除里程碑（僅 pending 狀態可刪除）"""
    ms = await _get_milestone(milestone_id)
    project = await _get_project(ms["project_id"])
    _assert_participant(project, user_id)

    if ms["status"] != "pending":
        raise StateConflictError(f"Cannot delete milestone in '{ms['status']}' status (only 'pending' allowed)")

    if _db():
        supabase.table("milestones").delete().eq("id", milestone_id).execute()
        # 重新排序剩餘 milestones 的 seq
        remaining = supabase.table("milestones").select("id, seq") \
            .eq("project_id", ms["project_id"]).order("seq").execute()
        for idx, row in enumerate(remaining.data or [], start=1):
            if row["seq"] != idx:
                supabase.table("milestones").update({"seq": idx}) \
                    .eq("id", row["id"]).execute()
    else:
        _milestones.pop(milestone_id, None)
        # 重新排序 in-memory milestones
        remaining = sorted(
            [m for m in _milestones.values() if m["project_id"] == ms["project_id"]],
            key=lambda x: x.get("seq", 0),
        )
        for idx, m in enumerate(remaining, start=1):
            m["seq"] = idx

    await audit.log_action(ms["project_id"], user_id, "milestone_deleted", {
        "milestone_id": milestone_id,
        "title": ms["title"],
    })
    return ms


async def _update_status(milestone_id: str, new_status: str, extra: dict = None) -> dict:
    if _db():
        update_data = {"status": new_status}
        if extra:
            update_data.update(extra)
        resp = supabase.table("milestones").update(update_data) \
            .eq("id", milestone_id).execute()
        if not resp.data:
            raise NotFoundError("Milestone")
        return resp.data[0]
    ms = _milestones.get(milestone_id)
    if not ms:
        raise NotFoundError("Milestone")
    ms["status"] = new_status
    ms["updated_at"] = _now()
    if extra:
        ms.update(extra)
    return ms


# ── 入金 (Fund) ──────────────────────────────────────────────

async def fund_milestone(milestone_id: str, user_id: str) -> dict:
    ms = await _get_milestone(milestone_id)
    project = await _get_project(ms["project_id"])

    if project.get("status") in ("completed", "cancelled"):
        raise StateConflictError("Cannot operate on milestones of a completed/cancelled project")
    if project.get("client_id") != user_id:
        raise ForbiddenError("Only the project client can fund milestones")
    if ms["status"] != "pending":
        raise StateConflictError(f"Cannot fund milestone in '{ms['status']}' status")

    payment = await newebpay.create_payment(
        milestone_id=milestone_id,
        amount=int(float(ms["amount"])),
        description=f"TrustCase 里程碑入金 - {ms['title']}",
    )

    is_real = payment.get("form_data") is not None

    if is_real:
        # 真實模式：等藍新 callback 再更新狀態
        if _db():
            supabase.table("milestones").update({"payment_id": payment["payment_id"]}) \
                .eq("id", milestone_id).execute()
        else:
            ms["payment_id"] = payment["payment_id"]
            ms["updated_at"] = _now()
    else:
        # Mock 模式：直接更新為 funded
        await _update_status(milestone_id, "funded")

    # 自動建立 escrow 託管記錄，確保驗收時能撥款
    from services import escrow
    try:
        esc = await escrow.create_checkout(milestone_id, user_id, float(ms["amount"]))
        if not is_real:
            # Mock 模式：escrow 也直接設為 funded
            await escrow.confirm_funded(esc["escrow_id"], payment.get("payment_id", ""))
    except StateConflictError:
        pass  # 已有 escrow 記錄，跳過

    await audit.log_action(ms["project_id"], user_id, "checkout_initiated" if is_real else "milestone_funded", {
        "milestone_id": milestone_id,
        "amount": ms["amount"],
        "payment_id": payment["payment_id"],
        "order_no": payment["order_no"],
    })

    payment["is_mock"] = not is_real
    return payment


async def handle_payment_authorized(milestone_id: str, trade_no: str):
    try:
        ms = await _get_milestone(milestone_id)
    except NotFoundError:
        logger.warning(f"[Milestone] Payment callback for unknown milestone: {milestone_id}")
        return

    if ms["status"] != "pending":
        return

    await _update_status(milestone_id, "funded")

    # 連動 escrow 確認入金
    from services import escrow
    escrow_record = await escrow.get_by_milestone(milestone_id)
    if escrow_record and escrow_record["status"] == "pending":
        await escrow.confirm_funded(escrow_record["id"], trade_no)

    await audit.log_action(ms["project_id"], "system", "milestone_funded", {
        "milestone_id": milestone_id,
        "amount": ms["amount"],
        "newebpay_trade_no": trade_no,
    })


# ── 提交交付 (Submit) ───────────────────────────────────────

async def submit_delivery(milestone_id: str, user_id: str, data: dict) -> dict:
    ms = await _get_milestone(milestone_id)
    project = await _get_project(ms["project_id"])

    if project.get("status") in ("completed", "cancelled"):
        raise StateConflictError("Cannot operate on milestones of a completed/cancelled project")
    if project.get("freelancer_id") != user_id:
        raise ForbiddenError("Only the freelancer can submit deliveries")
    if ms["status"] not in ("funded", "revision_requested"):
        raise StateConflictError(f"Cannot submit delivery in '{ms['status']}' status")

    if _db():
        # Write to deliverables table (EVA schema)
        # 版本號以「提交輪次」為單位：同一輪提交的所有檔案共用同一版本號
        # 舊版（is_latest=False）的最大版本 + 1 = 本輪版本號
        old_dlv = supabase.table("deliverables").select("version") \
            .eq("milestone_id", milestone_id).eq("is_latest", False).execute()
        old_max = max([d["version"] for d in (old_dlv.data or [])], default=0)
        next_version = old_max + 1

        dlv_row = {
            "milestone_id": milestone_id,
            "submitted_by": user_id,
            "version": next_version,
            "type": data.get("mime_type", "application/octet-stream"),
            "url": data.get("file_url", ""),
            "filename": data.get("file_name", ""),
            "file_size": data.get("file_size", 0),
            "description": data.get("description", ""),
            "attachment_id": data.get("attachment_id"),
        }
        try:
            dlv_resp = supabase.table("deliverables").insert(dlv_row).execute()
        except Exception as e:
            logger.error(f"[Milestone] deliverables insert exception: {e}")
            raise StateConflictError(f"交付物寫入失敗: {e}")

        if not dlv_resp.data:
            logger.error(f"[Milestone] deliverables insert returned no data. row={dlv_row}, resp={dlv_resp}")
            raise StateConflictError("交付物寫入失敗，請重試")

        logger.info(f"[Milestone] deliverable {dlv_resp.data[0]['id']} created for milestone {milestone_id}")
        ms = await _update_status(milestone_id, "submitted", {"submitted_at": _now()})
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


# ── Checklist ────────────────────────────────────────────────

async def update_checklist(milestone_id: str, user_id: str, item_index: int, checked: bool) -> dict:
    ms = await _get_milestone(milestone_id)
    project = await _get_project(ms["project_id"])

    if project.get("client_id") != user_id:
        raise ForbiddenError("Only the client can update checklist")
    if ms["status"] != "submitted":
        raise StateConflictError(f"Cannot update checklist in '{ms['status']}' status")

    checklist = ms.get("checklist") or []
    if item_index < 0 or item_index >= len(checklist):
        raise ValidationError(f"Invalid checklist index: {item_index}", "item_index")

    checklist[item_index]["checked"] = checked
    status_light = _compute_status_light(checklist)

    if _db():
        supabase.table("milestones").update({"checklist": checklist}) \
            .eq("id", milestone_id).execute()
    else:
        ms["updated_at"] = _now()

    await audit.log_action(ms["project_id"], user_id, "checklist_updated", {
        "milestone_id": milestone_id,
        "item_index": item_index,
        "checked": checked,
        "status_light": status_light,
    })

    return {**ms, "checklist": checklist, "status_light": status_light}


# ── 驗收 (Approve → accepted in DB) ─────────────────────────

async def approve_milestone(milestone_id: str, user_id: str) -> dict:
    ms = await _get_milestone(milestone_id)
    project = await _get_project(ms["project_id"])

    if project.get("status") in ("completed", "cancelled"):
        raise StateConflictError("Cannot operate on milestones of a completed/cancelled project")
    if project.get("client_id") != user_id:
        raise ForbiddenError("Only the project client can approve milestones")
    if ms["status"] != "submitted":
        raise StateConflictError(f"Cannot approve milestone in '{ms['status']}' status")

    checklist = ms.get("checklist", [])
    status_light = _compute_status_light(checklist)
    if checklist and status_light != "green":
        raise BusinessRuleError("business_rule_violation",
                                f"All checklist items must be checked. Current: {status_light}")

    payment_id = ms.get("payment_id")
    if payment_id:
        capture_result = await newebpay.capture_payment(payment_id)
        if capture_result.get("status") != "success":
            raise BusinessRuleError("payment_failed", "Failed to capture payment")

    # DB enum: "accepted" (not "approved")
    ms = await _update_status(milestone_id, "accepted", {"accepted_at": _now()} if _db() else None)

    # 連動 escrow release
    from services import escrow
    escrow_record = await escrow.get_by_milestone(milestone_id)
    if escrow_record and escrow_record["status"] == "funded":
        await escrow.release(escrow_record["id"], user_id)
        # escrow 放款成功，milestone 連動更新為 released
        ms = await _update_status(milestone_id, "released")

    await audit.log_action(ms["project_id"], user_id, "milestone_approved", {
        "milestone_id": milestone_id,
        "amount": ms["amount"],
    })

    # 更新接案者統計
    freelancer_id = project.get("freelancer_id")
    if freelancer_id:
        try:
            from api.v1.utils_freelancer_stats import update_freelancer_stats
            from core.database import supabase
            await update_freelancer_stats(supabase, freelancer_id)
        except Exception as e:
            logger.warning(f"[Milestone] update_freelancer_stats failed: {e}")

    return ms


# ── 手動撥款 (Release) ────────────────────────────────────────

async def release_milestone(milestone_id: str, user_id: str) -> dict:
    """手動撥款：milestone accepted + escrow funded → released"""
    ms = await _get_milestone(milestone_id)
    project = await _get_project(ms["project_id"])

    if project.get("client_id") != user_id:
        raise ForbiddenError("Only the project client can release milestones")
    if ms["status"] != "accepted":
        raise StateConflictError(f"Cannot release milestone in '{ms['status']}' status (only 'accepted' allowed)")

    from services import escrow
    escrow_record = await escrow.get_by_milestone(milestone_id)
    if not escrow_record:
        raise StateConflictError("No escrow record found for this milestone")

    if escrow_record["status"] == "released":
        # escrow 已放款但 milestone 還卡在 accepted（歷史資料不一致），直接補更新
        ms = await _update_status(milestone_id, "released")
    elif escrow_record["status"] == "funded":
        await escrow.release(escrow_record["id"], user_id)
        ms = await _update_status(milestone_id, "released")
    else:
        raise StateConflictError(f"Cannot release: escrow is '{escrow_record['status']}' (expected 'funded')")

    await audit.log_action(ms["project_id"], user_id, "milestone_released", {
        "milestone_id": milestone_id,
        "amount": ms["amount"],
        "escrow_id": escrow_record["id"],
    })

    # 更新接案者統計
    freelancer_id = project.get("freelancer_id")
    if freelancer_id:
        try:
            from api.v1.utils_freelancer_stats import update_freelancer_stats
            from core.database import supabase
            await update_freelancer_stats(supabase, freelancer_id)
        except Exception as e:
            logger.warning(f"[Milestone] update_freelancer_stats failed: {e}")

    return ms


# ── 要求修改 (revision_requested in DB) ─────────────────────

async def request_revision(milestone_id: str, user_id: str, reason: str) -> dict:
    ms = await _get_milestone(milestone_id)
    project = await _get_project(ms["project_id"])

    if project.get("client_id") != user_id:
        raise ForbiddenError("Only the client can request revisions")
    if ms["status"] != "submitted":
        raise StateConflictError(f"Cannot request revision in '{ms['status']}' status")

    extra = {"submitted_at": None}
    # Reset checklist in both modes
    checklist = ms.get("checklist") or []
    for item in checklist:
        item["checked"] = False

    if _db():
        extra["revision_count"] = (ms.get("revision_count", 0) or 0) + 1
        extra["checklist"] = checklist
        # 將此 milestone 所有舊交付物標記為非最新版
        supabase.table("deliverables").update({"is_latest": False}) \
            .eq("milestone_id", milestone_id).execute()

    # DB enum: "revision_requested"
    ms = await _update_status(milestone_id, "revision_requested", extra)

    if not _db():
        ms["delivery"] = None
        ms["revision_count"] = ms.get("revision_count", 0) + 1

    await audit.log_action(ms["project_id"], user_id, "milestone_revision_requested", {
        "milestone_id": milestone_id,
        "reason": reason,
        "revision_count": ms.get("revision_count", 1),
    })

    return ms


# ── 爭議 (disputed in DB) ───────────────────────────────────

async def raise_dispute(milestone_id: str, user_id: str, data: dict) -> dict:
    ms = await _get_milestone(milestone_id)
    project = await _get_project(ms["project_id"])
    _assert_participant(project, user_id)

    if ms["status"] not in ("submitted", "funded"):
        raise StateConflictError(f"Cannot raise dispute in '{ms['status']}' status")

    # DB enum: "disputed" (not "dispute")
    ms = await _update_status(milestone_id, "disputed")

    await audit.log_action(ms["project_id"], user_id, "dispute_raised", {
        "milestone_id": milestone_id,
        "type": data.get("type"),
        "description": data.get("description"),
    })

    return ms


# ── Test helpers ─────────────────────────────────────────────

def _seed_project(data: dict) -> dict:
    proj = {"id": data["id"], "client_id": data["client_id"],
            "freelancer_id": data.get("freelancer_id"),
            "status": data.get("status", "active")}
    _projects[proj["id"]] = proj
    return proj

def _get_all() -> list[dict]:
    return list(_milestones.values())

def _clear():
    _milestones.clear()
    _projects.clear()
