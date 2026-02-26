# ============================================================
# TrustCase API - Intake Agent Routes
# POST /ai/intake — 拆解需求
# GET  /ai/intake/{id} — 查詢結果
# POST /ai/intake/apply — 一鍵建案
# ============================================================

from fastapi import APIRouter, Depends

from ..core.auth import AuthContext, get_current_user
from ..core.errors import NotFoundError, MissingParameterError
from ..schemas.common import IntakeAnalyze, IntakeApply
from ..services import intake as intake_svc
from ..services import project as project_svc
from ..services import spec as spec_svc
from ..services import milestone as ms_svc

router = APIRouter(tags=["Intake Agent"])


@router.post("/ai/intake", status_code=201)
async def analyze_intake(body: IntakeAnalyze, auth: AuthContext = Depends(get_current_user)):
    return await intake_svc.analyze(auth.user_id, body.model_dump())


@router.get("/ai/intake/{intake_id}")
async def get_intake(intake_id: str, auth: AuthContext = Depends(get_current_user)):
    result = await intake_svc.get_by_id(intake_id)
    if not result:
        raise NotFoundError("Intake result")
    return result


@router.post("/ai/intake/apply", status_code=201)
async def apply_intake(body: IntakeApply, auth: AuthContext = Depends(get_current_user)):
    """
    一鍵建案: intake result → Project + Spec + Milestones

    Phase 0: 各 service 使用獨立 in-memory Map，需手動同步
    Phase 1: 改用 DB 後自然同步
    """
    intake = await intake_svc.get_by_id(body.intake_id)
    if not intake:
        raise NotFoundError("Intake result")

    # 1. 建立專案
    project = await project_svc.create(auth.user_id, {
        "title": intake["project_name"],
        "description": intake["description"],
        "budget_min": intake["budget_range"]["min"],
        "budget_max": intake["budget_range"]["max"],
        "tech_stack": intake["required_skills"],
    })

    # 2. 同步 project 到 milestone service (Phase 0)
    ms_svc._seed_project({
        "id": project["id"],
        "client_id": auth.user_id,
        "status": "in_progress",
        "contract_status": "active",
    })

    # 3. 生成規格書
    spec = await spec_svc.generate(project["id"], auth.user_id, {
        "description": intake["description"],
        "budget_range": {"min": intake["budget_range"]["min"], "max": intake["budget_range"]["max"]},
    })

    # 4. 建立里程碑
    total_budget = (intake["budget_range"]["min"] + intake["budget_range"]["max"]) / 2
    milestone_ids = []

    for ms_data in intake["suggested_milestones"]:
        amount = round(total_budget * (ms_data["percentage"] / 100))
        checklist = [s["acceptance_criteria"][0] for s in intake["user_stories"][:3] if s["acceptance_criteria"]]

        created = await ms_svc.create(project["id"], auth.user_id, {
            "title": ms_data["title"],
            "description": ms_data["description"],
            "amount": amount,
            "checklist": checklist,
        })
        milestone_ids.append(created["id"])

    return {
        "project_id": project["id"],
        "spec_id": spec["id"],
        "milestone_ids": milestone_ids,
        "message": f"專案「{intake['project_name']}」已建立，含 {len(milestone_ids)} 個里程碑",
    }
