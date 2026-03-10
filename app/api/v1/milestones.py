# ============================================================
# TrustCase API - Milestone Routes
# 對應: TrustCase_API_Specification.md §7.2
#
# 統一使用 api.v1.deps.get_current_user (回傳 dict)
# 統一使用 services.milestone as ms_svc
# ============================================================

from fastapi import APIRouter, Depends

from api.v1.deps import get_current_user
from schemas.common import (
    MilestoneCreate, MilestoneUpdate, ChecklistUpdate, DeliverySubmit,
    RevisionRequest, DisputeCreate,
)
from services import milestone as ms_svc

router = APIRouter(tags=["Milestones"])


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
    project_id: str,
    current_user: dict = Depends(get_current_user),
):
    return await ms_svc.list_by_project(project_id)


@router.get("/milestones/{milestone_id}")
async def get_milestone(
    milestone_id: str,
    current_user: dict = Depends(get_current_user),
):
    return await ms_svc.get_by_id(milestone_id)


@router.patch("/milestones/{milestone_id}")
async def update_milestone(
    milestone_id: str,
    body: MilestoneUpdate,
    current_user: dict = Depends(get_current_user),
):
    return await ms_svc.update(milestone_id, current_user["id"], body.dict(exclude_none=True))


@router.delete("/milestones/{milestone_id}")
async def delete_milestone(
    milestone_id: str,
    current_user: dict = Depends(get_current_user),
):
    await ms_svc.delete(milestone_id, current_user["id"])
    return {"status": "success"}


# ── 入金 (藍新 MPG) ─────────────────────────────────────────

@router.post("/milestones/{milestone_id}/fund")
async def fund_milestone(
    milestone_id: str,
    current_user: dict = Depends(get_current_user),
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
    milestone_id: str,
    current_user: dict = Depends(get_current_user),
):
    """業主驗收通過 → 藍新請款 (Capture)"""
    return await ms_svc.approve_milestone(milestone_id, current_user["id"])


# ── 手動撥款 ─────────────────────────────────────────────────

@router.post("/milestones/{milestone_id}/release")
async def release_milestone(
    milestone_id: str,
    current_user: dict = Depends(get_current_user),
):
    """業主手動撥款：accepted + escrow funded → released"""
    return await ms_svc.release_milestone(milestone_id, current_user["id"])


# ── 要求修改 ─────────────────────────────────────────────────

@router.post("/milestones/{milestone_id}/revision")
async def request_revision(
    milestone_id: str,
    body: RevisionRequest,
    current_user: dict = Depends(get_current_user),
):
    return await ms_svc.request_revision(
        milestone_id, current_user["id"], body.reason
    )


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
