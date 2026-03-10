

from typing import List, Optional
from pydantic import BaseModel

class PortfolioCreate(BaseModel):
    user_id: str
    title: str
    description: Optional[str] = None
    thumbnail_url: Optional[str] = None
    project_url: Optional[str] = None
    technologies: Optional[List[str]] = None
    primary_skill_id: Optional[int] = None
    start_date: Optional[str] = None
    order_index: Optional[int] = None
    end_date: Optional[str] = None

# 🚀 2. 定義更新用的模型 (一定要放在 @router.patch 之前)
class PortfolioUpdate(BaseModel):
    
    title: Optional[str] = None
    description: Optional[str] = None
    thumbnail_url: Optional[str] = None
    project_url: Optional[str] = None
    technologies: Optional[List[str]] = None
    primary_skill_id: Optional[str] = None
    order_index: Optional[int] = None
    start_date: Optional[str] = None
    end_date: Optional[str] = None
