from fastapi import APIRouter, HTTPException, Query, Path, Depends
from typing import List, Optional
from schemas.project import (
    ProjectCreateRequest,
    ProjectUpdateRequest,
    ProjectResponse,
    PaginatedProjectResponse,
<<<<<<< HEAD
=======
    BidCreateRequest,
>>>>>>> origin/trustcase_dev_v2
    ProjectAssignRequest,
    ProjectCompleteRequest,
)
from services.project_service import project_service
<<<<<<< HEAD
from services import milestone as ms_svc
from models.project_state import ProjectStatus
from api.v1.deps import get_current_user, require_client, require_freelancer
import uuid
import logging

logger = logging.getLogger(__name__)

api_router_projects = APIRouter()

=======
from models.project_state import ProjectStatus
from api.v1.deps import get_current_user, require_client, require_freelancer
import uuid

api_router_projects = APIRouter()

>>>>>>> origin/trustcase_dev_v2
# ----------------- 1. Core CRUD -----------------


@api_router_projects.post("/projects", response_model=ProjectResponse)
async def create_project_draft(
    data: ProjectCreateRequest, current_user: dict = Depends(require_client)
):
    """
    建立專案草稿 (P0)
    """
    project_dict = data.dict(exclude_unset=True)
<<<<<<< HEAD
    skills = project_dict.pop("skills", None)
    milestones = project_dict.pop("milestones", None)
=======
>>>>>>> origin/trustcase_dev_v2
    if "client_id" not in project_dict and current_user.get("id"):
        project_dict["client_id"] = current_user["id"]

    created = await project_service.create_project(project_dict)
<<<<<<< HEAD
    if skills:
        await project_service.save_project_skills(created["id"], skills)
    if milestones:
        await _save_milestones(created["id"], current_user["id"], milestones)
=======
>>>>>>> origin/trustcase_dev_v2
    return created


@api_router_projects.post("/projects/direct-publish", response_model=ProjectResponse)
async def create_and_publish_project(
    data: ProjectCreateRequest, current_user: dict = Depends(require_client)
):
    """
    建立專案草稿並立刻發布 (P0)
    """
    project_dict = data.dict(exclude_unset=True)
<<<<<<< HEAD
    skills = project_dict.pop("skills", None)
    milestones = project_dict.pop("milestones", None)
=======
>>>>>>> origin/trustcase_dev_v2
    if "client_id" not in project_dict and current_user.get("id"):
        project_dict["client_id"] = current_user["id"]

    created_and_published = await project_service.create_and_publish_project(
        project_dict
    )
<<<<<<< HEAD
    if skills:
        await project_service.save_project_skills(created_and_published["id"], skills)
    if milestones:
        await _save_milestones(created_and_published["id"], current_user["id"], milestones)
    return created_and_published


async def _save_milestones(project_id: str, user_id: str, milestones: list):
    """將前端傳入的里程碑列表寫入 milestones 表（直接 insert，不走 ms_svc.create 的驗證）"""
    from core.database import supabase
    for idx, m in enumerate(milestones):
        try:
            row = {
                "project_id": project_id,
                "seq": idx + 1,
                "title": m.get("title", f"階段 {idx + 1}"),
                "description": m.get("description", ""),
                "amount": float(m.get("amount", 0)),
                "weight": m.get("percentage", m.get("weight", 0)),
                "status": "pending",
                "due_date": m.get("due_date") or m.get("deadline_at"),
                "timeout_days": m.get("estimated_days"),
            }
            supabase.table("milestones").insert(row).execute()
        except Exception as e:
            logger.warning(f"[Milestone] Failed to create milestone {idx+1} for project {project_id}: {e}")


@api_router_projects.get("/projects", response_model=PaginatedProjectResponse)
async def list_projects(
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=50),
    status: Optional[str] = Query(None),
    client_id: Optional[str] = Query(None),
):
    """
    列出專案（支援篩選、分頁） (P0)
    """
    skip = (page - 1) * page_size
    items, total = await project_service.get_projects(
        skip=skip, limit=page_size, status=status, client_id=client_id
    )

    return {
        "items": items,
        "total": total,
        "page": page,
        "page_size": page_size,
        "has_more": skip + len(items) < total,
    }


=======
    return created_and_published


@api_router_projects.get("/projects", response_model=PaginatedProjectResponse)
async def list_projects(
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=50),
    status: Optional[str] = Query(None),
    client_id: Optional[str] = Query(None),
):
    """
    列出專案（支援篩選、分頁） (P0)
    """
    skip = (page - 1) * page_size
    items, total = await project_service.get_projects(
        skip=skip, limit=page_size, status=status, client_id=client_id
    )

    return {
        "items": items,
        "total": total,
        "page": page,
        "page_size": page_size,
        "has_more": skip + len(items) < total,
    }


>>>>>>> origin/trustcase_dev_v2
@api_router_projects.get("/projects/{project_id}", response_model=ProjectResponse)
async def get_project(project_id: str = Path(...)):
    """
    取得專案詳情 (P0)
    """
    project = await project_service.get_project(project_id)
    return project


@api_router_projects.patch("/projects/{project_id}", response_model=ProjectResponse)
async def update_project(
    data: ProjectUpdateRequest,
    project_id: str = Path(...),
    current_user: dict = Depends(require_client),
):
    """
    更新專案（可用於繼續編輯草稿） (P0)
    """
<<<<<<< HEAD
    project = await project_service.get_project(project_id)
    if project["client_id"] != current_user["id"]:
        raise HTTPException(status_code=403, detail="Only the project owner can perform this action")
=======
>>>>>>> origin/trustcase_dev_v2
    update_dict = data.dict(exclude_unset=True)
    updated = await project_service.update_project(project_id, update_dict)
    return updated


@api_router_projects.delete("/projects/{project_id}")
async def delete_project(
    project_id: str = Path(...), current_user: dict = Depends(require_client)
):
    """
    刪除專案（僅草稿） (P0)
    """
<<<<<<< HEAD
    project = await project_service.get_project(project_id)
    if project["client_id"] != current_user["id"]:
        raise HTTPException(status_code=403, detail="Only the project owner can perform this action")
=======
>>>>>>> origin/trustcase_dev_v2
    await project_service.delete_draft(project_id)
    return {"status": "success", "message": f"Draft {project_id} deleted."}


# ----------------- 2. State Transitions -----------------


@api_router_projects.post(
    "/projects/{project_id}/publish", response_model=ProjectResponse
)
async def publish_project(
    project_id: str = Path(...), current_user: dict = Depends(require_client)
):
    """
    發布專案 (Draft -> Published) (P0)
    """
<<<<<<< HEAD
    project = await project_service.get_project(project_id)
    if project["client_id"] != current_user["id"]:
        raise HTTPException(status_code=403, detail="Only the project owner can perform this action")
    updated = await project_service.update_status(project_id, ProjectStatus.PUBLISHED, current_user["id"])
=======
    updated = await project_service.update_status(project_id, ProjectStatus.PUBLISHED)
>>>>>>> origin/trustcase_dev_v2
    return updated


@api_router_projects.post(
    "/projects/{project_id}/close", response_model=ProjectResponse
)
async def close_project(
    project_id: str = Path(...), current_user: dict = Depends(require_client)
):
    """
    關閉專案 (Any -> Cancelled) (P1)
    """
<<<<<<< HEAD
    project = await project_service.get_project(project_id)
    if project["client_id"] != current_user["id"]:
        raise HTTPException(status_code=403, detail="Only the project owner can perform this action")
    updated = await project_service.update_status(project_id, ProjectStatus.CANCELLED, current_user["id"])
=======
    updated = await project_service.update_status(project_id, ProjectStatus.CANCELLED)
>>>>>>> origin/trustcase_dev_v2
    return updated


@api_router_projects.post(
    "/projects/{project_id}/complete", response_model=ProjectResponse
)
async def complete_project(
    data: ProjectCompleteRequest,
    project_id: str = Path(...),
    current_user: dict = Depends(require_client),
):
    """
    完成專案 (Active -> Completed) (P0)
    觸發款項支付 (目前暫不處理金流，僅觸發狀態機並記錄案主評分)
    """
<<<<<<< HEAD
    project = await project_service.get_project(project_id)
    if project["client_id"] != current_user["id"]:
        raise HTTPException(status_code=403, detail="Only the project owner can perform this action")
    updated = await project_service.complete_project(project_id, data.completion_score, current_user["id"])
    return updated


# ── 雙方確認結案 ─────────────────────────────────────────────

@api_router_projects.post(
    "/projects/{project_id}/request-completion", response_model=ProjectResponse
)
async def request_completion(
    project_id: str = Path(...),
    current_user: dict = Depends(get_current_user),
):
    """
    業主申請結案 (Active -> pending_completion)
    需所有里程碑均已完成 (released/paid)
    """
    project = await project_service.get_project(project_id)
    if project["client_id"] != current_user["id"]:
        raise HTTPException(status_code=403, detail="Only the project client can request completion")
    if project["status"] != "active":
        raise HTTPException(status_code=409, detail=f"Project is '{project['status']}', expected 'active'")

    # 確認所有里程碑均已完成
    milestones = await ms_svc.list_by_project(project_id)
    if not milestones:
        raise HTTPException(status_code=409, detail="No milestones found")
    incomplete = [m for m in milestones if m["status"] not in ("released", "paid")]
    if incomplete:
        raise HTTPException(status_code=409, detail=f"{len(incomplete)} milestone(s) not completed yet")

    updated = await project_service.update_status(project_id, ProjectStatus.PENDING_COMPLETION, current_user["id"])
    return updated


@api_router_projects.post(
    "/projects/{project_id}/confirm-completion", response_model=ProjectResponse
)
async def confirm_completion(
    project_id: str = Path(...),
    current_user: dict = Depends(get_current_user),
):
    """
    接案者確認結案 (pending_completion -> completed)
    """
    project = await project_service.get_project(project_id)
    if project["freelancer_id"] != current_user["id"]:
        raise HTTPException(status_code=403, detail="Only the freelancer can confirm completion")
    if project["status"] != "pending_completion":
        raise HTTPException(status_code=409, detail=f"Project is '{project['status']}', expected 'pending_completion'")

    from datetime import datetime, timezone
    await project_service.update_project(project_id, {
        "actual_end_date": datetime.now(timezone.utc).isoformat(),
    })
    updated = await project_service.update_status(project_id, ProjectStatus.COMPLETED, current_user["id"])
=======
    updated = await project_service.complete_project(project_id, data.completion_score)
>>>>>>> origin/trustcase_dev_v2
    return updated
