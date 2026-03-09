# -*- coding: utf-8 -*-
"""
Milestone State Machine
Defines valid states and allowed transitions.
"""
from enum import Enum
from fastapi import HTTPException


class MilestoneStatus(str, Enum):
    pending = "pending"
    funded = "funded"
    submitted = "submitted"
    approved = "approved"
    released = "released"
    dispute = "dispute"


# Valid transition map: current_status -> list of allowed next statuses
ALLOWED_TRANSITIONS: dict[MilestoneStatus, list[MilestoneStatus]] = {
    MilestoneStatus.pending:   [MilestoneStatus.funded],
    MilestoneStatus.funded:    [MilestoneStatus.submitted, MilestoneStatus.dispute],
    MilestoneStatus.submitted: [MilestoneStatus.approved, MilestoneStatus.funded, MilestoneStatus.dispute],
    MilestoneStatus.approved:  [MilestoneStatus.released],
}


def validate_transition(current: str, next_status: str) -> None:
    """Raise HTTPException 400 if the state transition is not allowed."""
    try:
        current_state = MilestoneStatus(current)
        next_state = MilestoneStatus(next_status)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=f"Invalid status value: {e}")

    allowed = ALLOWED_TRANSITIONS.get(current_state, [])
    if next_state not in allowed:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid transition: {current_state} -> {next_state}. Allowed: {[s.value for s in allowed]}"
        )
