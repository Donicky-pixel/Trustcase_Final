from enum import Enum
from typing import Dict, List

class ProjectStatus(str, Enum):
    DRAFT = "draft"
    OPEN = "published"        # DB: published
    IN_PROGRESS = "active"    # DB: active (assuming mapping)
    COMPLETED = "completed"
    FAILED = "cancelled"      # DB: cancelled (assuming mapping)

# 合法轉移表 (Transition Map)
TRANSITION_MAP: Dict[ProjectStatus, List[ProjectStatus]] = {
    ProjectStatus.DRAFT: [ProjectStatus.OPEN],
    ProjectStatus.OPEN: [ProjectStatus.IN_PROGRESS, ProjectStatus.FAILED],
    ProjectStatus.IN_PROGRESS: [ProjectStatus.COMPLETED, ProjectStatus.FAILED],
    ProjectStatus.COMPLETED: [],  # 終止狀態
    ProjectStatus.FAILED: [],     # 終止狀態
}

def is_valid_transition(current_status: ProjectStatus, new_status: ProjectStatus) -> bool:
    allowed_next_statuses = TRANSITION_MAP.get(current_status, [])
    return new_status in allowed_next_statuses
