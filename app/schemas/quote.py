from typing import List, Optional, Literal
from pydantic import BaseModel, Field
from datetime import datetime
import uuid
from models.quote_state import QuoteStatus

class QuoteCreateRequest(BaseModel):
    """報價/投標請求模型"""
    amount: float = Field(..., gt=0, description="報價金額 (全案金額)")
    duration_weeks: int = Field(..., gt=0, description="預估工期(週)")
    summary: str = Field(..., min_length=10, description="交付方案摘要 (Cover Letter)")

class QuoteUpdateStatusRequest(BaseModel):
    """更新報價狀態請求模型"""
    status: QuoteStatus = Field(..., description="目標狀態")
    feedback: Optional[str] = Field(None, description="案主回饋或拒絕理由")

class QuoteResponse(BaseModel):
    """報價回應模型"""
    id: str
    project_id: str
    freelancer_id: Optional[str]
    team_id: Optional[str]
    
    full_project_amount: Optional[float]
    full_project_duration_days: Optional[int]
    cover_letter: Optional[str]
    
    status: Optional[str]
    freelancer: Optional[dict] = None
<<<<<<< HEAD
    project: Optional[dict] = None
=======
>>>>>>> origin/trustcase_dev_v2
    
    # 其他可能包含的反饋欄位
    client_feedback: Optional[str]
    rejection_reason: Optional[str]
    
    submitted_at: Optional[datetime]
    created_at: Optional[datetime]
    updated_at: Optional[datetime]

class PaginatedQuoteResponse(BaseModel):
    items: List[QuoteResponse]
    total: int
    page: int
    page_size: int
    has_more: bool
