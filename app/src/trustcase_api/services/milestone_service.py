"""
里程碑服務層 (Milestone Service)
業務邏輯：更新里程碑狀態並觸發接案者統計資料更新
"""
from supabase import Client
from fastapi import HTTPException
from src.trustcase_api.api.v1.utils_freelancer_stats import update_freelancer_stats


async def update_milestone_status(supabase: Client, milestone_id: str, status: str) -> dict:
    """更新里程碑狀態，若已接受或已放款則順帶更新接案者統計"""
    response = (
        supabase.table("milestones")
        .update({"status": status})
        .eq("id", milestone_id)
        .execute()
    )
    milestone = response.data[0] if response.data else None
    if not milestone:
        raise HTTPException(status_code=404, detail="Milestone not found")

    if status in ("accepted", "released"):
        project_resp = (
            supabase.table("projects")
            .select("freelancer_id")
            .eq("id", milestone["project_id"])
            .single()
            .execute()
        )
        freelancer_id = project_resp.data.get("freelancer_id") if project_resp.data else None
        if freelancer_id:
            await update_freelancer_stats(supabase, freelancer_id)

    return milestone
