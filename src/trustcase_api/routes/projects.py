# ============================================================
# TrustCase API - Project Routes
# 對應: TrustCase_API_Specification.md §7.1
# ============================================================

from fastapi import APIRouter, Depends, Query
from typing import Optional

from ..core.auth import AuthContext, get_current_user
from ..schemas.common import ProjectCreate
from ..services import project as project_svc

router = APIRouter(tags=["Projects"])


@router.post("/projects", status_code=201)
async def create_project(body: ProjectCreate, auth: AuthContext = Depends(get_current_user)):
    return await project_svc.create(auth.user_id, body.model_dump())


@router.get("/projects")
async def list_projects(
    status: Optional[str] = None,
    role: Optional[str] = None,
    limit: int = Query(20, ge=1, le=100),
    cursor: Optional[str] = None,
    auth: AuthContext = Depends(get_current_user),
):
    return await project_svc.list_projects(auth.user_id, status, role, limit, cursor)


@router.get("/projects/{project_id}")
async def get_project(project_id: str, auth: AuthContext = Depends(get_current_user)):
    return await project_svc.get_by_id(project_id, auth.user_id)


@router.post("/projects/{project_id}/publish")
async def publish_project(project_id: str, auth: AuthContext = Depends(get_current_user)):
    return await project_svc.publish(project_id, auth.user_id)


@router.post("/projects/{project_id}/assign")
async def assign_freelancer(project_id: str, body: dict, auth: AuthContext = Depends(get_current_user)):
    return await project_svc.assign_freelancer(project_id, auth.user_id, body["freelancer_id"])
