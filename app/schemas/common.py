from pydantic import BaseModel, Field
from typing import Optional, Any

# ============================================================
# TrustCase API - Pydantic Schemas
# 對應: TrustCase_API_Specification.md
# ============================================================


class ErrorDetail(BaseModel):
    """
    TrustCase 標準錯誤格式。
    """

    type: str  # "invalid_request_error" | "api_error"
    code: str  # "parameter_invalid" | "internal_error" 等
    message: str  # 人類可讀的錯誤訊息
    param: Optional[str] = None  # 哪個欄位有問題


class ErrorResponse(BaseModel):
    """包裝 ErrorDetail 的外層"""

    error: ErrorDetail


class HealthResponse(BaseModel):
    """健康檢查回應"""

    status: str
    version: str
    service: str


# ── Common ───────────────────────────────────────────────────


class PaginationMeta(BaseModel):
    has_more: bool
    next_cursor: Optional[str] = None
    total: Optional[int] = None


# ── Audit ────────────────────────────────────────────────────


class AuditLogOut(BaseModel):
    id: str
    project_id: str
    user_id: str
    action: str
    payload: dict[str, Any]
    payload_hash: str
    ip_address: str
    user_agent: Optional[str] = None
    created_at: str


# ── Project ──────────────────────────────────────────────────


class ProjectCreate(BaseModel):
    title: str = Field(min_length=1)
    description: str = Field(min_length=1)
    budget_min: Optional[float] = 0
    budget_max: Optional[float] = 0
    tech_stack: Optional[list[str]] = []


class ProjectOut(BaseModel):
    id: str
    title: str
    description: str
    client_id: str
    freelancer_id: Optional[str] = None
    status: str
    budget_min: float
    budget_max: float
    tech_stack: list[str]
    spec_id: Optional[str] = None
    contract_id: Optional[str] = None
    published_at: Optional[str] = None
    created_at: str
    updated_at: str


# ── Milestone ────────────────────────────────────────────────


class ChecklistItemOut(BaseModel):
    item: str
    checked: bool


class DeliveryInfoOut(BaseModel):
    file_url: str
    file_name: str
    file_size: int
    content_hash: str
    description: str
    submitted_at: str


class MilestoneCreate(BaseModel):
    title: str = Field(min_length=1)
    description: Optional[str] = ""
    amount: float = Field(ge=0)
    due_date: Optional[str] = None
    sequence: Optional[int] = None
    checklist: Optional[list[str]] = []


class MilestoneOut(BaseModel):
    id: str
    project_id: str
    title: str
    description: str
    amount: float
    currency: str
    status: str
    sequence: int
    due_date: Optional[str] = None
    checklist: list[ChecklistItemOut]
    delivery: Optional[DeliveryInfoOut] = None
    payment_status: Optional[str] = None
    created_at: str
    updated_at: str


class MilestoneUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    amount: Optional[float] = Field(default=None, ge=0)
    weight: Optional[int] = Field(default=None, ge=0, le=100)
    due_date: Optional[str] = None
    timeout_days: Optional[int] = Field(default=None, gt=0)
    seq: Optional[int] = Field(default=None, ge=1)


class ChecklistUpdate(BaseModel):
    item_index: int
    checked: bool


class DeliverySubmit(BaseModel):
    file_url: str = Field(min_length=1)
    file_name: str = Field(min_length=1)
    file_size: int = Field(gt=0)
    content_hash: str = Field(min_length=1)
    attachment_id: Optional[str] = None
    description: str = ""


class DisputeCreate(BaseModel):
    type: str = Field(min_length=1)
    description: str = Field(min_length=1)
    evidence_urls: Optional[list[str]] = []


class RevisionRequest(BaseModel):
    reason: str = Field(min_length=1)


# ── Spec ─────────────────────────────────────────────────────


class SpecGenerate(BaseModel):
    description: str = Field(min_length=1)
    project_id: Optional[str] = "standalone"
    budget_range: Optional[dict] = None
    tech_stack: Optional[list[str]] = None
    intake_result: Optional[dict] = None


class SpecChat(BaseModel):
    message: str = Field(min_length=1)
    project_id: Optional[str] = None
    context: Optional[dict] = None


class SpecEstimate(BaseModel):
    spec_id: Optional[str] = None
    description: Optional[str] = None
    complexity: Optional[str] = "medium"


# ── Contract ─────────────────────────────────────────────────


class ContractGenerate(BaseModel):
    terms: Optional[dict] = None


class ContractSign(BaseModel):
    agreed_to_terms: bool


# ── Intake ───────────────────────────────────────────────────


class IntakeAnalyze(BaseModel):
    input: str = Field(min_length=2)
    preferred_budget: Optional[dict] = None


class IntakeApply(BaseModel):
    intake_id: str = Field(min_length=1)


# ── Payment (藍新) ───────────────────────────────────────────


class FundMilestone(BaseModel):
    payment_method: Optional[str] = "credit_card"


class PaymentRecord(BaseModel):
    """業主確認已付款"""

    amount: float = Field(gt=0)
    payment_method: str = "bank_transfer"
    payment_ref: Optional[str] = None
    note: Optional[str] = None


class PaymentConfirm(BaseModel):
    """接案者確認已收款"""

    confirmed: bool = True
