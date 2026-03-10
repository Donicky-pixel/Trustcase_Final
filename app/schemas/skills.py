from pydantic import BaseModel
from typing import List, Optional

# 1. 用於「單筆新增」的 Schema
class SkillCreate(BaseModel):
    user_id: str
    skill_name: str        # 👈 前端傳過來的標籤文字
    category: Optional[str] = "domain"

# 2. 用於「單筆刪除」或「單筆回傳」的 Schema
class SkillResponse(BaseModel):
    id: int                # 👈 這是 user_skills 表裡的自增 ID
    user_id: str
    skill_id: int
    skill_name: Optional[str] = None
    category: Optional[str] = None

# 3. 妳原本的「批次更新」可以留著，但把欄位設為 Optional
class SkillItem(BaseModel):
    skill_id: Optional[int] = None # 可能是現有的 ID
    name: Optional[str] = None      # 也可能是新輸入的名字
    category: Optional[str] = None

class UserSkillsUpdate(BaseModel):
    skills: List[SkillItem]

class AddUserSkillRequest(BaseModel):
    user_id: str
    skill_id: int
