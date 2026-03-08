from fastapi import APIRouter, HTTPException, Depends
from supabase import Client
from api.deps import get_db
from services import milestone_service
from core.auth import AuthContext, get_current_user
from api.v1.deps import get_current_user
from schemas.common import (
    MilestoneCreate,
    ChecklistUpdate,
    DeliverySubmit,
    RevisionRequest,
    DisputeCreate,
)
from services import milestone as ms_svc

# ============================================================
# TrustCase API - Milestone Routes
# 對應: TrustCase_API_Specification.md §7.2
# ============================================================

router = APIRouter(tags=["Milestones"])


@router.patch("/milestones/{milestone_id}/status")
async def update_milestone_status(
    milestone_id: str,
    status: str,
    supabase: Client = Depends(get_db),
):
    """更新里程碑狀態"""
    try:
        return await milestone_service.update_milestone_status(
            supabase, milestone_id, status
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ── CRUD ─────────────────────────────────────────────────────


@router.post("/projects/{project_id}/milestones", status_code=201)
async def create_milestone(
    project_id: str,
    body: MilestoneCreate,
    current_user: dict = Depends(get_current_user),
):
    return await ms_svc.create(project_id, current_user["id"], body.model_dump())


@router.get("/projects/{project_id}/milestones")
async def list_milestones(
    project_id: str, current_user: dict = Depends(get_current_user)
):
    return await ms_svc.list_by_project(project_id)


@router.get("/milestones/{milestone_id}")
async def get_milestone(
    milestone_id: str, current_user: dict = Depends(get_current_user)
):
    return await ms_svc.get_by_id(milestone_id)


# ── 入金 (藍新 MPG) ─────────────────────────────────────────


@router.post("/milestones/{milestone_id}/fund")
async def fund_milestone(
    milestone_id: str, current_user: dict = Depends(get_current_user)
):
    """建立藍新付款頁面 (授權模式，不直接扣款)"""
    return await ms_svc.fund_milestone(milestone_id, current_user["id"])


# ── 提交交付 ─────────────────────────────────────────────────


@router.post("/milestones/{milestone_id}/submit")
async def submit_delivery(
    milestone_id: str,
    body: DeliverySubmit,
    current_user: dict = Depends(get_current_user),
):
    return await ms_svc.submit_delivery(
        milestone_id, current_user["id"], body.model_dump()
    )


# ── Checklist ────────────────────────────────────────────────


@router.patch("/milestones/{milestone_id}/checklist")
async def update_checklist(
    milestone_id: str,
    body: ChecklistUpdate,
    current_user: dict = Depends(get_current_user),
):
    return await ms_svc.update_checklist(
        milestone_id, current_user["id"], body.item_index, body.checked
    )


# ── 驗收 (藍新請款) ─────────────────────────────────────────


@router.post("/milestones/{milestone_id}/approve")
async def approve_milestone(
    milestone_id: str, current_user: dict = Depends(get_current_user)
):
    """業主驗收通過 → 藍新請款 (Capture)"""
    return await ms_svc.approve_milestone(milestone_id, current_user["id"])


# ── 要求修改 ─────────────────────────────────────────────────


@router.post("/milestones/{milestone_id}/revision")
async def request_revision(
    milestone_id: str,
    body: RevisionRequest,
    current_user: dict = Depends(get_current_user),
):
    return await ms_svc.request_revision(milestone_id, current_user["id"], body.reason)


# ── 爭議 ─────────────────────────────────────────────────────


@router.post("/milestones/{milestone_id}/dispute")
async def raise_dispute(
    milestone_id: str,
    body: DisputeCreate,
    current_user: dict = Depends(get_current_user),
):
    return await ms_svc.raise_dispute(
        milestone_id, current_user["id"], body.model_dump()
    )
