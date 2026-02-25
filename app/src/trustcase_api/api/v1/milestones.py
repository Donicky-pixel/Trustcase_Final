from fastapi import APIRouter, HTTPException, Depends
from supabase import Client
from src.trustcase_api.api.deps import get_db
from .utils_freelancer_stats import update_freelancer_stats

router = APIRouter()


@router.patch("/{milestone_id}/status")
async def update_milestone_status(
    milestone_id: str,
    status: str,
    supabase: Client = Depends(get_db),
):
    # 1. 更新 milestone 狀態
    response = (
        supabase.table("milestones")
        .update({"status": status})
        .eq("id", milestone_id)
        .execute()
    )

    milestone = response.data[0] if response.data else None
    if not milestone:
        raise HTTPException(status_code=404, detail="Milestone not found")

    # 2. 狀態是 accepted 或 released 時更新 freelancer stats
    if status in ("accepted", "released"):
        project_resp = (
            supabase.table("projects")
            .select("freelancer_id")
            .eq("id", milestone["project_id"])
            .single()
            .execute()
        )
        freelancer_id = (
            project_resp.data.get("freelancer_id") if project_resp.data else None
        )
        if freelancer_id:
            await update_freelancer_stats(supabase, freelancer_id)

    return milestone