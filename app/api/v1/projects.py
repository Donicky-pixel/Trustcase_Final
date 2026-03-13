from fastapi import APIRouter, HTTPException, Query, Path, Depends
from typing import List, Optional
from schemas.project import (
    ProjectCreateRequest,
    ProjectUpdateRequest,
    ProjectResponse,
    PaginatedProjectResponse,
    ProjectAssignRequest,
    ProjectCompleteRequest,
)
from services.project_service import project_service
from services import milestone as ms_svc
from models.project_state import ProjectStatus
from api.v1.deps import get_current_user, require_client, require_freelancer
import uuid
import logging

logger = logging.getLogger(__name__)

api_router_projects = APIRouter()

# ----------------- 1. Core CRUD -----------------


@api_router_projects.post("/projects", response_model=ProjectResponse)
async def create_project_draft(
    data: ProjectCreateRequest, current_user: dict = Depends(require_client)
):
    """
    建立專案草稿 (P0)
    """
    project_dict = data.dict(exclude_unset=True)
    skills = project_dict.pop("skills", None)
    milestones = project_dict.pop("milestones", None)
    if "client_id" not in project_dict and current_user.get("id"):
        project_dict["client_id"] = current_user["id"]

    created = await project_service.create_project(project_dict)
    if skills:
        await project_service.save_project_skills(created["id"], skills)
    if milestones:
        await _save_milestones(created["id"], current_user["id"], milestones)
    return created


@api_router_projects.post("/projects/direct-publish", response_model=ProjectResponse)
async def create_and_publish_project(
    data: ProjectCreateRequest, current_user: dict = Depends(require_client)
):
    """
    建立專案草稿並立刻發布 (P0)
    """
    project_dict = data.dict(exclude_unset=True)
    skills = project_dict.pop("skills", None)
    milestones = project_dict.pop("milestones", None)
    if "client_id" not in project_dict and current_user.get("id"):
        project_dict["client_id"] = current_user["id"]

    created_and_published = await project_service.create_and_publish_project(
        project_dict
    )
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
            # 把前端傳來的 deliverables: string[] 轉成 checklist 格式
            deliverables = m.get("deliverables") or m.get("checklist") or []
            checklist_items = [
                {"item": (d if isinstance(d, str) else d.get("item", "")), "checked": False}
                for d in deliverables
                if (isinstance(d, str) and d.strip()) or (isinstance(d, dict) and d.get("item", "").strip())
            ]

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

            # checklist 欄位可能尚未建立，先嘗試包含再 fallback
            try:
                row_with_cl = {**row, "checklist": checklist_items}
                supabase.table("milestones").insert(row_with_cl).execute()
            except Exception:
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
    project = await project_service.get_project(project_id)
    if project["client_id"] != current_user["id"]:
        raise HTTPException(status_code=403, detail="Only the project owner can perform this action")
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
    project = await project_service.get_project(project_id)
    if project["client_id"] != current_user["id"]:
        raise HTTPException(status_code=403, detail="Only the project owner can perform this action")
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
    project = await project_service.get_project(project_id)
    if project["client_id"] != current_user["id"]:
        raise HTTPException(status_code=403, detail="Only the project owner can perform this action")
    updated = await project_service.update_status(project_id, ProjectStatus.PUBLISHED, current_user["id"])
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
    project = await project_service.get_project(project_id)
    if project["client_id"] != current_user["id"]:
        raise HTTPException(status_code=403, detail="Only the project owner can perform this action")
    updated = await project_service.update_status(project_id, ProjectStatus.CANCELLED, current_user["id"])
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
    return updated

# ----------------- Cancel Project -----------------

@api_router_projects.post(
    "/projects/{project_id}/cancel",
    summary="申請取消專案",
    tags=["Projects"],
)
async def cancel_project(
    project_id: str = Path(...),
    current_user: dict = Depends(get_current_user),
):
    """
    案主或接案者申請取消專案
    - 案件尚未配對（matching/published/draft）→ 直接取消
    - 案件進行中 → 需雙方同意（目前先直接取消，爭議流程 Phase 4 補）
    """
    updated = await project_service.cancel_project(project_id, current_user["id"])
    return updated

@api_router_projects.get("/projects/{project_id}/messages")
async def get_project_messages(project_id: str = Path(...)):
    """
    取得專案討論區訊息 (修正 405 與 500 欄位問題)
    """
    from core.database import supabase
    try:
        # 使用 !messages_sender_id_fkey 解決歧義，並使用資料庫正確的 real_name 欄位
        response = supabase.table("messages") \
            .select("*, user:users!messages_sender_id_fkey(display_name, avatar_url, real_name)") \
            .eq("project_id", project_id) \
            .order("created_at", desc=False) \
            .execute()
        return response.data
    except Exception as e:
        logger.error(f"Failed to fetch messages for project {project_id}: {e}")
        raise HTTPException(status_code=500, detail="無法讀取訊息")

@api_router_projects.post("/projects/{project_id}/messages")
async def send_project_message(
    data: dict,
    project_id: str = Path(...),
    current_user: dict = Depends(get_current_user)
):
    """
    在專案討論區發送訊息 (修正 405 與 recipient_id 必填問題)
    """
    from core.database import supabase
    content = data.get("content")
    if not content:
        raise HTTPException(status_code=400, detail="Content is required")

    try:
        # 為了避免 recipient_id 的 NOT NULL 限制導致失敗，
        # 如果你還沒去 Supabase 執行 ALTER TABLE，我們先暫時塞入 sender_id 作為收件者
        row = {
            "project_id": project_id,
            "sender_id": current_user["id"],
            "content": content,
            "recipient_id": current_user["id"]  # 暫時解決資料庫 constraint 問題
        }
        response = supabase.table("messages").insert(row).execute()
        return response.data[0]
    except Exception as e:
        logger.error(f"Failed to send message for project {project_id}: {e}")
        raise HTTPException(status_code=500, detail="訊息發送失敗")