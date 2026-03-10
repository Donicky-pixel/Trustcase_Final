# ============================================================
# TrustCase API - QuoteService (In-memory)
# 對應: quote_service.py (Supabase 版本)
#
# 狀態機: submitted → viewed → shortlisted → accepted/rejected
#         submitted/viewed/shortlisted → withdrawn
# ============================================================

import uuid
from datetime import datetime, timezone
from typing import Optional

from core.errors import (
    NotFoundError, ForbiddenError, StateConflictError,
    MissingParameterError, ValidationError,
)
from models.quote_state import QuoteStatus, is_valid_transition
from services import audit

_quotes: dict[str, dict] = {}
_projects: dict[str, dict] = {}


def _gen_id() -> str:
    return f"quote_{uuid.uuid4().hex[:16]}"


def _now() -> str:
    return datetime.now(timezone.utc).isoformat()


async def create(project_id: str, freelancer_id: str, data: dict) -> dict:
    """接案者提交報價"""
    # 驗證欄位
    amount = data.get("amount")
    if amount is None or amount <= 0:
        raise ValidationError("amount must be greater than 0")

    duration_weeks = data.get("duration_weeks")
    if duration_weeks is None or duration_weeks <= 0:
        raise ValidationError("duration_weeks must be greater than 0")

    summary = data.get("summary", "")
    if len(summary) < 10:
        raise ValidationError("summary must be at least 10 characters")

    # 檢查專案狀態
    project = _projects.get(project_id)
    if not project:
        raise NotFoundError("Project")
    if project.get("status") not in ("open", "published", "negotiating"):
        raise StateConflictError(f"Cannot submit quote for project in '{project.get('status')}' status")

    # 檢查角色
    if project.get("client_id") == freelancer_id:
        raise ForbiddenError("Client cannot submit quotes on their own project")

    # 檢查重複投標
    for q in _quotes.values():
        if (q["project_id"] == project_id
                and q["freelancer_id"] == freelancer_id
                and q["status"] not in ("rejected", "withdrawn")):
            raise StateConflictError("You have already submitted an active quote for this project")

    duration_days = duration_weeks * 7

    quote = {
        "id": _gen_id(),
        "project_id": project_id,
        "freelancer_id": freelancer_id,
        "full_project_amount": amount,
        "full_project_duration_days": duration_days,
        "cover_letter": summary,
        "status": QuoteStatus.SUBMITTED.value,
        "viewed_at": None,
        "responded_at": None,
        "rejection_reason": None,
        "client_feedback": None,
        "created_at": _now(),
        "updated_at": _now(),
    }

    _quotes[quote["id"]] = quote

    await audit.log_action(project_id, freelancer_id, "quote_submitted", {
        "quote_id": quote["id"],
        "amount": amount,
    })

    return quote


async def get_by_id(quote_id: str) -> dict:
    quote = _quotes.get(quote_id)
    if not quote:
        raise NotFoundError("Quote")
    return quote


async def get_project_quotes(project_id: str) -> list[dict]:
    """取得專案的所有報價"""
    return [q for q in _quotes.values() if q["project_id"] == project_id]


async def get_my_quotes(freelancer_id: str) -> list[dict]:
    """取得接案者所有的報價"""
    return [q for q in _quotes.values() if q["freelancer_id"] == freelancer_id]


async def get_my_quote(project_id: str, freelancer_id: str) -> Optional[dict]:
    """取得特定接案者在該專案的報價"""
    for q in _quotes.values():
        if q["project_id"] == project_id and q["freelancer_id"] == freelancer_id:
            return q
    return None


async def update_status(project_id: str, quote_id: str, user_id: str, data: dict) -> dict:
    """業主更新報價狀態"""
    quote = _quotes.get(quote_id)
    if not quote:
        raise NotFoundError("Quote")

    # 檢查專案所有權
    project = _projects.get(project_id)
    if not project:
        raise NotFoundError("Project")
    if project.get("client_id") != user_id:
        raise ForbiddenError("Only the project client can update quote status")

    new_status_str = data.get("status")
    if not new_status_str:
        raise MissingParameterError("status")

    try:
        new_status = QuoteStatus(new_status_str)
    except ValueError:
        raise ValidationError(f"Invalid status: {new_status_str}")

    current_status = QuoteStatus(quote["status"])

    if not is_valid_transition(current_status, new_status):
        raise StateConflictError(
            f"Invalid transition from {current_status.value} to {new_status.value}"
        )

    quote["status"] = new_status.value
    quote["updated_at"] = _now()

    # 處理時間戳和反饋
    if new_status == QuoteStatus.VIEWED:
        quote["viewed_at"] = _now()
    elif new_status == QuoteStatus.REJECTED:
        quote["responded_at"] = _now()
        if data.get("feedback"):
            quote["rejection_reason"] = data["feedback"]
    elif new_status == QuoteStatus.ACCEPTED:
        quote["responded_at"] = _now()

        # 連動: 更新專案狀態和 freelancer_id
        project["status"] = "active"
        project["freelancer_id"] = quote["freelancer_id"]
        project["total_amount"] = quote["full_project_amount"]
        project["accepted_quote_id"] = quote["id"]
        project["updated_at"] = _now()

        # Seed into milestone/contract stores for downstream usage
        from services import milestone, contract
        milestone._seed_project(project)
        contract._seed_project(project)

    elif new_status == QuoteStatus.SHORTLISTED:
        if project["status"] in ("open", "published"):
            project["status"] = "negotiating"
            project["updated_at"] = _now()

    await audit.log_action(project_id, user_id, f"quote_{new_status.value}", {
        "quote_id": quote_id,
    })

    return quote


async def withdraw(project_id: str, quote_id: str, freelancer_id: str) -> dict:
    """接案者撤回報價"""
    quote = _quotes.get(quote_id)
    if not quote:
        raise NotFoundError("Quote")
    if quote["freelancer_id"] != freelancer_id:
        raise ForbiddenError("You can only withdraw your own quote")

    current_status = QuoteStatus(quote["status"])
    if not is_valid_transition(current_status, QuoteStatus.WITHDRAWN):
        raise StateConflictError(
            f"Cannot withdraw quote from status {current_status.value}"
        )

    quote["status"] = QuoteStatus.WITHDRAWN.value
    quote["updated_at"] = _now()
    return quote


# Test helpers
def _seed_project(proj: dict):
    _projects[proj["id"]] = proj


def _get_all() -> list[dict]:
    return list(_quotes.values())


def _clear():
    _quotes.clear()
    _projects.clear()
