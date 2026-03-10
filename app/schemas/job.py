from pydantic import BaseModel, ConfigDict
from typing import List, Optional, Literal
from datetime import datetime

# 基礎 Job 模型
class JobBase(BaseModel):
    title: str
    description: str
    category: str
    budget: int
    budget_type: Literal['hourly', 'fixed']
    duration: Literal['small', 'medium', 'large']
    experience_level: Literal['entry', 'intermediate', 'expert']
    verified_payment: bool = False
    ai_spec_ready: bool = False

# 用於 API 回傳的完整資料格式
class Job(JobBase):
    id: str
    status: str
    posted_at: datetime
    client_id: str
    proposals: int = 0

    # 允許自動將資料庫物件轉為 Pydantic 模型
    model_config = ConfigDict(from_attributes=True)

# 統計數據格式
class JobStats(BaseModel):
    total_jobs: int
    avg_budget: int
    new_today: int