from typing import List, Optional, Literal
from pydantic import BaseModel, Field

class MilestoneCreateSchema(BaseModel):
    id: Optional[str] = None
    title: str
    description: str
    percentage: int
    amount: int
    estimated_days: int
    order_index: int
    status: Optional[str] = "pending"

class TeamRoleSchema(BaseModel):
    role: str
    headcount: int
    min_rank_tier: str
    min_on_time_rate: float

class ProjectCreateRequest(BaseModel):
    title: str
    description: Optional[str] = None
    category_id: Optional[int] = None  # maps to category_id
    project_type: Optional[Literal["solo", "team"]] = "solo"
    
    # Budget related
    budget_type: Literal["fixed", "hourly"] = "fixed"
    budget_amount: Optional[float] = Field(None, ge=0)
    hourly_rate: Optional[float] = Field(None, ge=0)
    currency: str = "TWD"
    
    # Time related
    estimated_hours: Optional[int] = Field(None, ge=0)
    start_date: Optional[str] = None # ISO format date
    estimated_end_date: Optional[str] = None # ISO format date
    
    # PoC related
    is_poc: bool = False
    poc_amount: Optional[float] = Field(None, ge=0)
    
    # Legacy/UI helpers (keep if needed for backward compatibility or mapping)
    skills: List[str] = []
    milestones: List[MilestoneCreateSchema] = []
    
    # Optional logic fields
    escrow_confirmed: bool = False
    team_roles: List[TeamRoleSchema] = []
    dict_budget_range: Optional[str] = None # For compatibility if needed by frontend

class ProjectClient(BaseModel):
    display_name: Optional[str] = None
    avatar_url: Optional[str] = None

class ProjectSchema(BaseModel):
    id: str
    title: str
    description: str
    category: str
    project_type: Literal["solo", "team"]
    status: str
    client_id: str
    budget_min: int
    budget_max: int
    budget_range: str
    duration_weeks: int
    deadline_at: Optional[str] = None
    skills: List[str]
    is_anonymous: bool
    created_at: str
    updated_at: str
    client: ProjectClient
    bid_count: int
    is_favorited: bool

class PaginatedProjectResponse(BaseModel):
    items: List[ProjectSchema]
    total: int
    page: int
    page_size: int
    has_more: bool

class MilestoneSchema(BaseModel):
    id: str
    title: str
    description: str
    percentage: int
    amount: int
    estimated_days: int
    order_index: int
    status: Literal["pending", "in_progress", "completed", "paid"]
    deadline_at: Optional[str] = None
    paid_at: Optional[str] = None

class AcceptanceCriteriaSchema(BaseModel):
    id: str
    description: str
    is_ai_generated: bool
    order_index: int

class QASchema(BaseModel):
    id: str
    asked_by: str
    question: str
    answer: Optional[str] = None
    answered_by: Optional[str] = None
    answered_at: Optional[str] = None
    created_at: str

class ClientDetailSchema(BaseModel):
    display_name: Optional[str]
    avatar_url: Optional[str]
    is_verified: bool = True
    total_projects: int = 12
    success_rate_percent: int = 95

class ProjectDetailResponse(BaseModel):
    id: str
    title: str
    description: str
    category: str
    project_type: str
    status: str
    client_id: str
    budget_min: int
    budget_max: int
    budget_range: str
    duration_weeks: int
    deadline_at: Optional[str]
    skills: List[str]
    difficulty: Optional[str]
    is_anonymous: bool
    created_at: str
    updated_at: str
    bid_count: int
    is_favorited: bool
    client: ClientDetailSchema
    milestones: List[MilestoneSchema]
    acceptance_criteria: List[AcceptanceCriteriaSchema]
    faqs: List[QASchema]

class BidCreateRequest(BaseModel):
    """投標請求模型"""
    amount: int = Field(..., gt=0, description="報價金額", example=100000)
    duration_weeks: int = Field(..., gt=0, description="預估工期(週)", example=6)
    summary: str = Field(..., min_length=30, description="交付方案摘要，至少30字", example="針對此電商後台專案，我預計採用 React 18 搭配 Tailwind CSS 進行前端開發...")
