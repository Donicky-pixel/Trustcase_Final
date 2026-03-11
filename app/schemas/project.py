from typing import List, Optional, Literal, Any
<<<<<<< HEAD
from pydantic import BaseModel, Field, model_validator
=======
from pydantic import BaseModel, Field
>>>>>>> origin/trustcase_dev_v2
from datetime import date, datetime
import uuid

# --- Enums matching DB ---
ProjectType = Literal[
    "web_development",
    "app_development",
    "ui_ux_design",
    "sql_design",
    "devops",
    "ai_ml",
    "other",
]
BudgetType = Literal["fixed", "hourly"]
ProjectStatusLiteral = Literal[
<<<<<<< HEAD
    "draft", "published", "negotiating", "active", "pending_completion", "completed", "cancelled", "disputed"
=======
    "draft", "published", "negotiating", "active", "completed", "cancelled", "disputed"
>>>>>>> origin/trustcase_dev_v2
]

# --- Request Schemas ---


class ProjectCreateRequest(BaseModel):
    client_id: Optional[str] = Field(None, description="UUID of the client")
    freelancer_id: Optional[str] = None
    team_id: Optional[str] = None
    category_id: Optional[int] = None

    title: str = Field(..., min_length=1, description="專案標題為必填")
    description: Optional[str] = None
    project_type: Optional[ProjectType] = None
<<<<<<< HEAD
    status: Literal["draft"] = "draft"
=======
    status: Optional[ProjectStatusLiteral] = "draft"
>>>>>>> origin/trustcase_dev_v2

    budget_type: Optional[BudgetType] = "fixed"
    budget_min: Optional[float] = Field(default=None, ge=0)
    budget_max: Optional[float] = Field(default=None, ge=0)
    hourly_rate: Optional[float] = Field(default=0.0, ge=0)
    currency: Optional[str] = "TWD"

    estimated_hours: Optional[int] = Field(default=0, ge=0)

    is_poc: Optional[bool] = False
    poc_parent_project_id: Optional[str] = None
    poc_amount: Optional[float] = Field(default=0.0, ge=0)

    template_id: Optional[str] = None

    start_date: Optional[date] = None
    estimated_end_date: Optional[date] = None

<<<<<<< HEAD
    skills: Optional[List[str]] = Field(default=None, description="技能名稱列表")
    milestones: Optional[List[dict]] = Field(default=None, description="里程碑列表")

    @model_validator(mode="after")
    def validate_budget(self):
        if self.budget_min is not None and self.budget_max is not None:
            if self.budget_min > self.budget_max:
                raise ValueError("budget_min 不可大於 budget_max")
        return self

=======
>>>>>>> origin/trustcase_dev_v2

class ProjectUpdateRequest(BaseModel):
    # 用於繼續編輯草稿或更新專案（所有欄位皆可選）
    client_id: Optional[str] = None
    freelancer_id: Optional[str] = None
    team_id: Optional[str] = None
    category_id: Optional[int] = None

    title: Optional[str] = None
    description: Optional[str] = None
    project_type: Optional[ProjectType] = None
    status: Optional[ProjectStatusLiteral] = None

    budget_type: Optional[BudgetType] = None
    budget_min: Optional[float] = Field(default=None, ge=0)
    budget_max: Optional[float] = Field(default=None, ge=0)
    hourly_rate: Optional[float] = Field(default=None, ge=0)
    currency: Optional[str] = None

    estimated_hours: Optional[int] = Field(default=None, ge=0)

    is_poc: Optional[bool] = None
    poc_parent_project_id: Optional[str] = None
    poc_amount: Optional[float] = Field(default=None, ge=0)

    template_id: Optional[str] = None

    start_date: Optional[date] = None
    estimated_end_date: Optional[date] = None

<<<<<<< HEAD
    @model_validator(mode="after")
    def validate_budget(self):
        if self.budget_min is not None and self.budget_max is not None:
            if self.budget_min > self.budget_max:
                raise ValueError("budget_min 不可大於 budget_max")
        return self

=======
>>>>>>> origin/trustcase_dev_v2

class BidCreateRequest(BaseModel):
    """投標請求模型"""

    amount: int = Field(..., gt=0, description="報價金額")
    duration_weeks: int = Field(..., gt=0, description="預估工期(週)")
    summary: str = Field(..., min_length=10, description="交付方案摘要")


class ProjectAssignRequest(BaseModel):
    freelancer_id: Optional[str] = None
    team_id: Optional[str] = None


class ProjectCompleteRequest(BaseModel):
    completion_score: int = Field(
        ..., ge=1, le=5, description="Client review score (1-5)"
    )


# --- Response Schemas ---


<<<<<<< HEAD
class ClientBrief(BaseModel):
    display_name: Optional[str] = None
    avatar_url: Optional[str] = None


=======
>>>>>>> origin/trustcase_dev_v2
class ProjectResponse(BaseModel):
    id: str
    client_id: str
    freelancer_id: Optional[str]
    team_id: Optional[str]
    category_id: Optional[int]

    title: str
    description: Optional[str]
    project_type: Optional[ProjectType]
    status: ProjectStatusLiteral

    budget_type: Optional[BudgetType]
    budget_min: Optional[float]
    budget_max: Optional[float]
    hourly_rate: Optional[float]
    currency: Optional[str]

    accepted_quote_id: Optional[str]
    estimated_hours: Optional[int]

    total_amount: float
    escrowed_amount: float
    released_amount: float

    is_poc: Optional[bool]
    poc_parent_project_id: Optional[str]
    poc_amount: Optional[float]

    template_id: Optional[str]
    completion_score: Optional[int]

    start_date: Optional[date]
    estimated_end_date: Optional[date]
    actual_end_date: Optional[date]

    created_at: datetime
    updated_at: datetime
    deleted_at: Optional[datetime]

<<<<<<< HEAD
    skills: Optional[List[str]] = None
    client: Optional[ClientBrief] = None
    bid_count: Optional[int] = None

=======
>>>>>>> origin/trustcase_dev_v2

class PaginatedProjectResponse(BaseModel):
    items: List[ProjectResponse]
    total: int
    page: int
    page_size: int
    has_more: bool
