# ============================================================
# TrustCase API - Spec Routes
# 對應: TrustCase_API_Specification.md §7.5
# ============================================================

from fastapi import APIRouter, Depends

from api.v1.deps import get_current_user
from schemas.common import SpecGenerate, SpecChat, SpecEstimate
from services import spec as spec_svc
from services import audit

router = APIRouter(tags=["Specs"])


@router.post("/ai/generate-spec", status_code=201)
async def generate_spec(body: SpecGenerate, current_user: dict = Depends(get_current_user)):
    spec = await spec_svc.generate(body.project_id or "standalone", current_user["id"], body.model_dump())
    return {
        "spec_json": spec["spec_json"],
        "spec_id": spec["id"],
        "content_hash": spec["content_hash"],
    }


@router.post("/specs/{spec_id}/confirm")
async def confirm_spec(spec_id: str, current_user: dict = Depends(get_current_user)):
    return await spec_svc.confirm(spec_id, current_user["id"])


@router.get("/projects/{project_id}/spec")
async def get_project_specs(project_id: str, current_user: dict = Depends(get_current_user)):
    specs = await spec_svc.get_by_project(project_id)
    return {"data": specs}


@router.post("/specs/chat")
async def spec_chat(body: SpecChat, current_user: dict = Depends(get_current_user)):
    return await spec_svc.chat(current_user["id"], body.model_dump())


@router.post("/specs/estimate")
async def spec_estimate(body: SpecEstimate, current_user: dict = Depends(get_current_user)):
    return await spec_svc.estimate(current_user["id"], body.model_dump())


@router.get("/projects/{project_id}/audit-logs")
async def get_audit_logs(
    project_id: str,
    action: str = None,
    limit: int = 20,
    cursor: str = None,
    current_user: dict = Depends(get_current_user),
):
    return await audit.get_by_project(project_id, action, limit, cursor)
