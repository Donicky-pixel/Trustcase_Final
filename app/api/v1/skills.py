<<<<<<< HEAD
from fastapi import APIRouter, HTTPException, Depends
from supabase import Client
from typing import Optional
from api.deps import get_db, resolve_user_id
from api.v1.deps import get_current_user
=======
﻿from fastapi import APIRouter, HTTPException, Depends
from supabase import Client
from typing import Optional
from api.deps import get_db, resolve_user_id
>>>>>>> origin/trustcase_dev_v2
from services import skill_service

router = APIRouter()


@router.get("")
async def get_all_skills(category: Optional[str] = None, supabase: Client = Depends(get_db)):
    """查詢所有已核准的技能"""
    try:
        return await skill_service.get_all_skills(supabase, category)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.get("/{user_id}")
<<<<<<< HEAD
async def get_user_skills(user_id: str, supabase: Client = Depends(get_db), current_user: dict = Depends(get_current_user)):
=======
async def get_user_skills(user_id: str, supabase: Client = Depends(get_db)):
>>>>>>> origin/trustcase_dev_v2
    """查詢使用者的所有技能"""
    try:
        actual_id = await resolve_user_id(user_id, supabase)
        return await skill_service.get_user_skills(supabase, actual_id)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("")
<<<<<<< HEAD
async def add_user_skill(payload: dict, supabase: Client = Depends(get_db), current_user: dict = Depends(get_current_user)):
    """新增單一技能"""
    try:
        skill_name = payload.get("skill_name")
        category = payload.get("category", "domain")
        return await skill_service.add_user_skill(supabase, current_user["id"], skill_name, category)
=======
async def add_user_skill(payload: dict, supabase: Client = Depends(get_db)):
    """新增單一技能"""
    try:
        user_id = payload.get("user_id")
        skill_name = payload.get("skill_name")
        category = payload.get("category", "domain")
        actual_id = await resolve_user_id(user_id, supabase)
        return await skill_service.add_user_skill(supabase, actual_id, skill_name, category)
>>>>>>> origin/trustcase_dev_v2
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.delete("/{id}")
<<<<<<< HEAD
async def delete_user_skill(id: int, supabase: Client = Depends(get_db), current_user: dict = Depends(get_current_user)):
    """刪除使用者技能"""
    try:
        # 驗證此技能關聯屬於當前使用者
        record = supabase.table("user_skills").select("user_id").eq("id", id).maybe_single().execute()
        if not record.data:
            raise HTTPException(status_code=404, detail="找不到該技能記錄")
        if record.data["user_id"] != current_user["id"]:
            raise HTTPException(status_code=403, detail="Cannot delete another user's skill")
        return await skill_service.delete_user_skill(supabase, id)
    except HTTPException:
        raise
=======
async def delete_user_skill(id: int, supabase: Client = Depends(get_db)):
    """刪除使用者技能"""
    try:
        return await skill_service.delete_user_skill(supabase, id)
>>>>>>> origin/trustcase_dev_v2
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
