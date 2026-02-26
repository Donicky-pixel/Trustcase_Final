# ============================================================
# TrustCase API - Spec Routes
# 對應: TrustCase_API_Specification.md §7.5
# ============================================================

from fastapi import APIRouter, Depends

from ..core.auth import AuthContext, get_current_user
from ..schemas.common import SpecGenerate, SpecChat, SpecEstimate
from ..services import spec as spec_svc
from ..services import audit

router = APIRouter(tags=["Specs"])


@router.post("/ai/generate-spec", status_code=201)
async def generate_spec(body: SpecGenerate, auth: AuthContext = Depends(get_current_user)):
    spec = await spec_svc.generate(body.project_id or "standalone", auth.user_id, body.model_dump())
    return {
        "spec_json": spec["spec_json"],
        "spec_id": spec["id"],
        "content_hash": spec["content_hash"],
    }


@router.post("/specs/{spec_id}/confirm")
async def confirm_spec(spec_id: str, auth: AuthContext = Depends(get_current_user)):
    return await spec_svc.confirm(spec_id, auth.user_id)


@router.get("/projects/{project_id}/spec")
async def get_project_specs(project_id: str, auth: AuthContext = Depends(get_current_user)):
    specs = await spec_svc.get_by_project(project_id)
    return {"data": specs}


@router.post("/specs/chat")
async def spec_chat(body: SpecChat, auth: AuthContext = Depends(get_current_user)):
    return await spec_svc.chat(auth.user_id, body.model_dump())


@router.post("/specs/estimate")
async def spec_estimate(body: SpecEstimate, auth: AuthContext = Depends(get_current_user)):
    return await spec_svc.estimate(auth.user_id, body.model_dump())


@router.get("/projects/{project_id}/audit-logs")
async def get_audit_logs(
    project_id: str,
    action: str = None,
    limit: int = 20,
    cursor: str = None,
    auth: AuthContext = Depends(get_current_user),
):
    return await audit.get_by_project(project_id, action, limit, cursor)
