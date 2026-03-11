from enum import Enum
from typing import Dict, List


class ProjectStatus(str, Enum):
    DRAFT = "draft"
    PUBLISHED = "published"
    NEGOTIATING = "negotiating"
    ACTIVE = "active"
<<<<<<< HEAD
    PENDING_COMPLETION = "pending_completion"
=======
>>>>>>> origin/trustcase_dev_v2
    COMPLETED = "completed"
    CANCELLED = "cancelled"
    DISPUTED = "disputed"


# 合法轉移表 (Transition Map)
TRANSITION_MAP: Dict[ProjectStatus, List[ProjectStatus]] = {
    ProjectStatus.DRAFT: [ProjectStatus.PUBLISHED, ProjectStatus.CANCELLED],
    ProjectStatus.PUBLISHED: [
        ProjectStatus.NEGOTIATING,
        ProjectStatus.ACTIVE,
        ProjectStatus.CANCELLED,
    ],
    ProjectStatus.NEGOTIATING: [
        ProjectStatus.ACTIVE,
        ProjectStatus.CANCELLED,
        ProjectStatus.PUBLISHED,
    ],
    ProjectStatus.ACTIVE: [
<<<<<<< HEAD
        ProjectStatus.PENDING_COMPLETION,
=======
>>>>>>> origin/trustcase_dev_v2
        ProjectStatus.COMPLETED,
        ProjectStatus.DISPUTED,
        ProjectStatus.CANCELLED,
    ],
<<<<<<< HEAD
    ProjectStatus.PENDING_COMPLETION: [
        ProjectStatus.COMPLETED,
        ProjectStatus.ACTIVE,  # 接案者拒絕結案時可退回
    ],
=======
>>>>>>> origin/trustcase_dev_v2
    ProjectStatus.COMPLETED: [],  # 終止狀態
    ProjectStatus.CANCELLED: [],  # 終止狀態
    ProjectStatus.DISPUTED: [
        ProjectStatus.ACTIVE,
        ProjectStatus.COMPLETED,
        ProjectStatus.CANCELLED,
    ],
}


def is_valid_transition(
    current_status: ProjectStatus, new_status: ProjectStatus
) -> bool:
    allowed_next_statuses = TRANSITION_MAP.get(current_status, [])
    return new_status in allowed_next_statuses
