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

# class ProjectCreateRequest(BaseModel):
#     title: str
#     description: Optional[str] = None
#     category_id: Optional[int] = None  # maps to category_id
#     project_type: Optional[Literal['web_development', 'app_development', 'ui_ux_design', 'sql_design', 'devops', 'ai_ml', 'other']] = "web_development"
    
#     # Budget related
#     budget_type: Literal["fixed", "hourly"] = "fixed"
#     budget_amount: Optional[float] = Field(None, ge=0)
#     hourly_rate: Optional[float] = Field(None, ge=0)
#     currency: str = "TWD"
    
#     # Time related
#     estimated_hours: Optional[int] = Field(None, ge=0)
#     start_date: Optional[str] = None # ISO format date
#     estimated_end_date: Optional[str] = None # ISO format date
    
#     # PoC related
#     is_poc: bool = False
#     poc_amount: Optional[float] = Field(None, ge=0)
    
#     # Legacy/UI helpers (keep if needed for backward compatibility or mapping)
#     skills: List[str] = []
#     milestones: List[MilestoneCreateSchema] = []
    
#     # Database Columns matching
#     client_id: str = Field(..., description="UUID of the client")
#     freelancer_id: Optional[str] = None
#     team_id: Optional[str] = None
#     accepted_quote_id: Optional[str] = None
    
#     # Financials
#     total_amount: float = 0
#     escrowed_amount: float = 0
#     released_amount: float = 0
    
#     # PoC / Relations
#     poc_parent_project_id: Optional[str] = None
#     template_id: Optional[str] = None
#     completion_score: int = 0
    
#     # Dates
#     actual_end_date: Optional[str] = None

#     # Legacy/UI helpers
#     escrow_confirmed: bool = False
#     team_roles: List[TeamRoleSchema] = []
#     # dict_budget_range: Optional[str] = None
# 測試版無not null
class ProjectCreateRequest(BaseModel):
    # 基礎資料 - 全部設為 Optional
    title: Optional[str] = None
    description: Optional[str] = None
    category_id: Optional[int] = None
    
    # Enum 型別建議給予預設值，並改為 Optional 以防萬一
    project_type: Optional[Literal['web_development', 'app_development', 'ui_ux_design', 'sql_design', 'devops', 'ai_ml', 'other']] = "other"
    status: Optional[str] = "draft"
    
    # 預算相關
    budget_type: Optional[Literal["fixed", "hourly"]] = "fixed"
    budget_amount: Optional[float] = Field(default=0.0, ge=0)
    hourly_rate: Optional[float] = Field(default=0.0, ge=0)
    currency: Optional[str] = "TWD"
    
    # 時間相關
    estimated_hours: Optional[int] = Field(default=0, ge=0)
    start_date: Optional[str] = None  # 建議先用 str 接收 ISO 字串
    estimated_end_date: Optional[str] = None
    actual_end_date: Optional[str] = None
    
    # PoC 相關
    is_poc: Optional[bool] = False
    poc_parent_project_id: Optional[str] = None
    poc_amount: Optional[float] = Field(default=0.0, ge=0)
    
    # 關聯 ID - 將 client_id 從必填 (...) 改為選填 (None)
    client_id: Optional[str] = Field(None, description="UUID of the client")
    freelancer_id: Optional[str] = None
    team_id: Optional[str] = None
    accepted_quote_id: Optional[str] = None
    template_id: Optional[str] = None
    
    # 金額累計
    total_amount: Optional[float] = 0.0
    escrowed_amount: Optional[float] = 0.0
    released_amount: Optional[float] = 0.0
    
    # 其他
    completion_score: Optional[int] = Field(default=0, ge=0, le=100)
    escrow_confirmed: Optional[bool] = False

    # 巢狀結構 - 如果 Swagger 依然轉圈圈，請先註釋掉下面這兩行進行測試
    skills: List[str] = []
    # milestones: List[MilestoneCreateSchema] = [] # 暫時註釋，若有循環引用會導致 Swagger 卡死
    # team_roles: List[TeamRoleSchema] = []       # 暫時註釋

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
