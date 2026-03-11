# -*- coding: utf-8 -*-
"""
Milestone State Machine
Defines valid states and allowed transitions.
"""
from enum import Enum
from fastapi import HTTPException


class MilestoneStatus(str, Enum):
    pending = "pending"
<<<<<<< HEAD
    funded = "funded"
    in_progress = "in_progress"
    submitted = "submitted"
    revision_requested = "revision_requested"
    accepted = "accepted"
    released = "released"
    disputed = "disputed"
    cancelled = "cancelled"
=======
    in_progress = "in_progress"
    submitted = "submitted"
    accepted = "accepted"
    released = "released"
>>>>>>> origin/trustcase_dev_v2


# Valid transition map: current_status -> list of allowed next statuses
ALLOWED_TRANSITIONS: dict[MilestoneStatus, list[MilestoneStatus]] = {
<<<<<<< HEAD
    MilestoneStatus.pending:            [MilestoneStatus.funded, MilestoneStatus.cancelled],
    MilestoneStatus.funded:             [MilestoneStatus.in_progress, MilestoneStatus.submitted, MilestoneStatus.disputed, MilestoneStatus.cancelled],
    MilestoneStatus.in_progress:        [MilestoneStatus.submitted, MilestoneStatus.disputed],
    MilestoneStatus.submitted:          [MilestoneStatus.accepted, MilestoneStatus.revision_requested, MilestoneStatus.disputed],
    MilestoneStatus.revision_requested: [MilestoneStatus.submitted, MilestoneStatus.disputed, MilestoneStatus.cancelled],
    MilestoneStatus.accepted:           [MilestoneStatus.released],
    MilestoneStatus.disputed:           [],
    MilestoneStatus.cancelled:          [],
=======
    MilestoneStatus.pending:     [MilestoneStatus.in_progress],
    MilestoneStatus.in_progress: [MilestoneStatus.submitted],
    MilestoneStatus.submitted:   [MilestoneStatus.accepted],
    MilestoneStatus.accepted:    [MilestoneStatus.released],
>>>>>>> origin/trustcase_dev_v2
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
