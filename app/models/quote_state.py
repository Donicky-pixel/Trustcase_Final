from enum import Enum
from typing import Dict, List

class QuoteStatus(str, Enum):
    DRAFT = "draft"
    SUBMITTED = "submitted"
    VIEWED = "viewed"
    SHORTLISTED = "shortlisted"
    ACCEPTED = "accepted"
    REJECTED = "rejected"
    WITHDRAWN = "withdrawn"

# 合法轉移表 (Transition Map)
TRANSITION_MAP: Dict[QuoteStatus, List[QuoteStatus]] = {
    QuoteStatus.DRAFT: [QuoteStatus.SUBMITTED, QuoteStatus.WITHDRAWN],
    QuoteStatus.SUBMITTED: [QuoteStatus.VIEWED, QuoteStatus.SHORTLISTED, QuoteStatus.ACCEPTED, QuoteStatus.REJECTED, QuoteStatus.WITHDRAWN],
    QuoteStatus.VIEWED: [QuoteStatus.SHORTLISTED, QuoteStatus.ACCEPTED, QuoteStatus.REJECTED, QuoteStatus.WITHDRAWN],
<<<<<<< HEAD
    QuoteStatus.SHORTLISTED: [QuoteStatus.VIEWED, QuoteStatus.ACCEPTED, QuoteStatus.REJECTED, QuoteStatus.WITHDRAWN],
=======
    QuoteStatus.SHORTLISTED: [QuoteStatus.ACCEPTED, QuoteStatus.REJECTED, QuoteStatus.WITHDRAWN],
>>>>>>> origin/trustcase_dev_v2
    QuoteStatus.ACCEPTED: [],  # 終止狀態，一旦進入 accepted 通常代表專案進入 active
    QuoteStatus.REJECTED: [],  # 終止狀態
    QuoteStatus.WITHDRAWN: [], # 終止狀態
}

def is_valid_transition(current_status: QuoteStatus, new_status: QuoteStatus) -> bool:
    allowed_next_statuses = TRANSITION_MAP.get(current_status, [])
    return new_status in allowed_next_statuses
