# -*- coding: utf-8 -*-
"""
Milestone State Machine
Defines valid states and allowed transitions.
"""
from enum import Enum
from fastapi import HTTPException


class MilestoneStatus(str, Enum):
    pending = "pending"
    in_progress = "in_progress"
    submitted = "submitted"
    accepted = "accepted"
    released = "released"


# Valid transition map: current_status -> list of allowed next statuses
ALLOWED_TRANSITIONS: dict[MilestoneStatus, list[MilestoneStatus]] = {
    MilestoneStatus.pending:     [MilestoneStatus.in_progress],
    MilestoneStatus.in_progress: [MilestoneStatus.submitted],
    MilestoneStatus.submitted:   [MilestoneStatus.accepted],
    MilestoneStatus.accepted:    [MilestoneStatus.released],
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
