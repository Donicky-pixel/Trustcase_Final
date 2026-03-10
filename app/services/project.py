# ============================================================
# TrustCase API - ProjectService
# 對應: TrustCase_Architecture.md §5.2 Project Status
# 狀態: draft → open → in_progress → completed
#                          ↕ dispute
# Phase 0: In-memory  |  Phase 1: Prisma/SQLAlchemy
# ============================================================

import uuid
from datetime import datetime, timezone
from typing import Optional

from core.errors import (
    NotFoundError, ForbiddenError, StateConflictError, MissingParameterError,
)
from services import audit


# Phase 0: In-memory store
_projects: dict[str, dict] = {}


def _gen_id() -> str:
    return f"proj_{uuid.uuid4().hex[:16]}"


def _now() -> str:
    return datetime.now(timezone.utc).isoformat()


async def create(user_id: str, data: dict) -> dict:
    if not data.get("title"):
        raise MissingParameterError("title")
    if not data.get("description"):
        raise MissingParameterError("description")

    project = {
        "id": _gen_id(),
        "title": data["title"],
        "description": data["description"],
        "client_id": user_id,
        "freelancer_id": None,
        "status": "draft",
        "budget_min": data.get("budget_min", 0),
        "budget_max": data.get("budget_max", 0),
        "tech_stack": data.get("tech_stack", []),
        "spec_id": None,
        "contract_id": None,
        "published_at": None,
        "created_at": _now(),
        "updated_at": _now(),
    }

    _projects[project["id"]] = project

    await audit.log_action(project["id"], user_id, "project_created", {
        "title": project["title"],
        "budget_min": project["budget_min"],
        "budget_max": project["budget_max"],
    })

    return project


async def get_by_id(project_id: str, user_id: str) -> dict:
    project = _projects.get(project_id)
    if not project:
        raise NotFoundError("Project")

    if project["status"] != "open":
        if project["client_id"] != user_id and project["freelancer_id"] != user_id:
            raise ForbiddenError("Only project participants can view this project")

    return project


async def list_projects(
    user_id: str,
    status: Optional[str] = None,
    role: Optional[str] = None,
    limit: int = 20,
    cursor: Optional[str] = None,
) -> dict:
    items = list(_projects.values())

    if role == "client":
        items = [p for p in items if p["client_id"] == user_id]
    elif role == "freelancer":
        items = [p for p in items if p["freelancer_id"] == user_id]
    else:
        items = [
            p for p in items
            if p["client_id"] == user_id or p["freelancer_id"] == user_id or p["status"] == "open"
        ]

    if status:
        items = [p for p in items if p["status"] == status]

    items.sort(key=lambda x: x["created_at"], reverse=True)

    start_idx = 0
    if cursor:
        for i, p in enumerate(items):
            if p["id"] == cursor:
                start_idx = i + 1
                break

    page = items[start_idx : start_idx + limit + 1]
    has_more = len(page) > limit
    if has_more:
        page.pop()

    return {
        "data": page,
        "has_more": has_more,
        "next_cursor": page[-1]["id"] if has_more and page else None,
    }


async def publish(project_id: str, user_id: str) -> dict:
    project = _projects.get(project_id)
    if not project:
        raise NotFoundError("Project")
    if project["client_id"] != user_id:
        raise ForbiddenError("Only the project client can publish")
    if project["status"] != "draft":
        raise StateConflictError(f"Cannot publish project in '{project['status']}' status")

    project["status"] = "open"
    project["published_at"] = _now()
    project["updated_at"] = _now()

    await audit.log_action(project_id, user_id, "project_published", {
        "project_id": project_id,
    })

    return project


async def assign_freelancer(project_id: str, user_id: str, freelancer_id: str) -> dict:
    project = _projects.get(project_id)
    if not project:
        raise NotFoundError("Project")
    if project["client_id"] != user_id:
        raise ForbiddenError("Only the client can assign freelancers")
    if project["status"] != "open":
        raise StateConflictError("Project must be open to assign")

    project["freelancer_id"] = freelancer_id
    project["status"] = "in_progress"
    project["updated_at"] = _now()
    return project


# Test helpers
def _get_all() -> list[dict]:
    return list(_projects.values())

def _seed(proj: dict):
    _projects[proj["id"]] = proj

def _clear():
    _projects.clear()
