from fastapi import APIRouter, HTTPException, Query, Path, Depends
from typing import List, Optional
from schemas.project import (
    ProjectCreateRequest,
    ProjectUpdateRequest,
    ProjectResponse,
    PaginatedProjectResponse,
    BidCreateRequest,
    ProjectAssignRequest,
    ProjectCompleteRequest
)
from services.project_service import project_service
from models.project_state import ProjectStatus
from api.v1.deps import get_current_user, require_client, require_freelancer
import uuid

api_router_projects = APIRouter()

# ----------------- 1. Core CRUD -----------------

@api_router_projects.post("/projects", response_model=ProjectResponse)
async def create_project_draft(data: ProjectCreateRequest, current_user: dict = Depends(require_client)):
    """
    建立專案草稿 (P0)
    """
    project_dict = data.dict(exclude_unset=True)
    if "client_id" not in project_dict and current_user.get("id"):
        project_dict["client_id"] = current_user["id"]
        
    created = await project_service.create_project(project_dict)
    return created

@api_router_projects.post("/projects/direct-publish", response_model=ProjectResponse)
async def create_and_publish_project(data: ProjectCreateRequest, current_user: dict = Depends(require_client)):
    """
    建立專案草稿並立刻發布 (P0)
    """
    project_dict = data.dict(exclude_unset=True)
    if "client_id" not in project_dict and current_user.get("id"):
        project_dict["client_id"] = current_user["id"]
        
    created_and_published = await project_service.create_and_publish_project(project_dict)
    return created_and_published

@api_router_projects.get("/projects", response_model=PaginatedProjectResponse)
async def list_projects(
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=50),
    status: Optional[str] = Query(None),
    client_id: Optional[str] = Query(None)
):
    """
    列出專案（支援篩選、分頁） (P0)
    """
    skip = (page - 1) * page_size
    items, total = await project_service.get_projects(skip=skip, limit=page_size, status=status, client_id=client_id)
    
    return {
        "items": items,
        "total": total,
        "page": page,
        "page_size": page_size,
        "has_more": skip + len(items) < total
    }

@api_router_projects.get("/projects/{project_id}", response_model=ProjectResponse)
async def get_project(project_id: str = Path(...)):
    """
    取得專案詳情 (P0)
    """
    project = await project_service.get_project(project_id)
    return project

@api_router_projects.patch("/projects/{project_id}", response_model=ProjectResponse)
async def update_project(data: ProjectUpdateRequest, project_id: str = Path(...), current_user: dict = Depends(require_client)):
    """
    更新專案（可用於繼續編輯草稿） (P0)
    """
    update_dict = data.dict(exclude_unset=True)
    updated = await project_service.update_project(project_id, update_dict)
    return updated

@api_router_projects.delete("/projects/{project_id}")
async def delete_project(project_id: str = Path(...), current_user: dict = Depends(require_client)):
    """
    刪除專案（僅草稿） (P0)
    """
    await project_service.delete_draft(project_id)
    return {"status": "success", "message": f"Draft {project_id} deleted."}

# ----------------- 2. State Transitions -----------------

@api_router_projects.post("/projects/{project_id}/publish", response_model=ProjectResponse)
async def publish_project(project_id: str = Path(...), current_user: dict = Depends(require_client)):
    """
    發布專案 (Draft -> Published) (P0)
    """
    updated = await project_service.update_status(project_id, ProjectStatus.PUBLISHED)
    return updated

@api_router_projects.post("/projects/{project_id}/close", response_model=ProjectResponse)
async def close_project(project_id: str = Path(...), current_user: dict = Depends(require_client)):
    """
    關閉專案 (Any -> Cancelled) (P1)
    """
    updated = await project_service.update_status(project_id, ProjectStatus.CANCELLED)
    return updated


@api_router_projects.post("/projects/{project_id}/complete", response_model=ProjectResponse)
async def complete_project(data: ProjectCompleteRequest, project_id: str = Path(...), current_user: dict = Depends(require_client)):
    """
    完成專案 (Active -> Completed) (P0)
    觸發款項支付 (目前暫不處理金流，僅觸發狀態機並記錄案主評分)
    """
    updated = await project_service.complete_project(project_id, data.completion_score)
    return updated

# ----------------- 3. Quotes (Placeholder) -----------------

@api_router_projects.get("/projects/{project_id}/quotes")
async def get_quotes(project_id: str = Path(...), current_user: dict = Depends(require_client)):
    """取得報價列表 (P1)"""
    return {"items": [], "message": "Quotes feature not fully implemented in this iteration."}

@api_router_projects.post("/projects/{project_id}/quotes")
async def submit_quote(data: BidCreateRequest, project_id: str = Path(...), current_user: dict = Depends(require_freelancer)):
    """接案者提交報價 (P1)"""
    # 預留，正常會 insert 到 quotes table
    return {"status": "success", "message": f"Quote for project {project_id} submitted."}

@api_router_projects.patch("/projects/{project_id}/quotes/{quote_id}")
async def update_quote(project_id: str, quote_id: str, current_user: dict = Depends(require_freelancer)):
    """更新報價 (P1)"""
    return {"status": "success", "message": f"Quote {quote_id} updated."}

@api_router_projects.post("/projects/{project_id}/quotes/{quote_id}/shortlist", response_model=ProjectResponse)
async def shortlist_quote(project_id: str = Path(...), quote_id: str = Path(...), current_user: dict = Depends(require_client)):
    """
    將報價設為 shortlist (P1)
    """
    updated = await project_service.shortlist_quote(project_id, quote_id)
    return updated

@api_router_projects.post("/projects/{project_id}/quotes/{quote_id}/accept", response_model=ProjectResponse)
async def accept_quote(project_id: str = Path(...), quote_id: str = Path(...), current_user: dict = Depends(require_client)):
    """
    接受報價 (P1)
    修改：將接受的 quote_id 存入，並將專案狀態推進至 ACTIVE
    """
    # 1. 記錄接受的報價
    await project_service.update_project(project_id, {"accepted_quote_id": quote_id})
    
    # 2. (可選) 這裡正常來說應該也要根據 quote_id 找出 freelancer_id 並寫入專案
    
    # 3. 狀態推進到 ACTIVE，代表專案正式啟動
    updated = await project_service.update_status(project_id, ProjectStatus.ACTIVE)
    return updated
