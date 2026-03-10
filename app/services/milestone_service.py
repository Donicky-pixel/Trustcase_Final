# -*- coding: utf-8 -*-
"""
Milestone Service
Business logic: validate state transition, update status, publish event.
"""
from supabase import Client
from fastapi import HTTPException

from models.milestone_states import validate_transition
from core.event_bus import event_bus


async def update_milestone_status(supabase: Client, milestone_id: str, status: str) -> dict:
    """
    Update milestone status with state machine validation.
    Publishes 'milestone_released' event when status is accepted or released.
    """
    # Fetch current milestone
    current_resp = (
        supabase.table("milestones")
        .select("id, status, project_id")
        .eq("id", milestone_id)
        .maybe_single()
        .execute()
    )
    current = current_resp.data if current_resp else None
    if not current:
        raise HTTPException(status_code=404, detail="Milestone not found")

    # Validate state transition
    validate_transition(current["status"], status)

    # Update status
    response = (
        supabase.table("milestones")
        .update({"status": status})
        .eq("id", milestone_id)
        .execute()
    )
    milestone = response.data[0] if response.data else None
    if not milestone:
        raise HTTPException(status_code=404, detail="Milestone update failed")

    # Publish event for accepted/released (decoupled via event bus)
    if status in ("accepted", "released"):
        project_resp = (
            supabase.table("projects")
            .select("freelancer_id")
            .eq("id", milestone["project_id"])
            .maybe_single()
            .execute()
        )
        freelancer_id = project_resp.data.get("freelancer_id") if (project_resp and project_resp.data) else None
        if freelancer_id:
            await event_bus.publish("milestone_released", {
                "freelancer_id": freelancer_id,
                "milestone_id": milestone_id,
                "status": status,
            })

    return milestone
