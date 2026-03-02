from fastapi import APIRouter, HTTPException, Depends
from supabase import Client
from typing import Optional
from src.trustcase_api.api.deps import get_db, resolve_user_id
from src.trustcase_api.services import skill_service

router = APIRouter()


@router.get("")
async def get_all_skills(category: Optional[str] = None, supabase: Client = Depends(get_db)):
    """查詢所有已核准的技能"""
    try:
        return await skill_service.get_all_skills(supabase, category)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.get("/{user_id}")
async def get_user_skills(user_id: str, supabase: Client = Depends(get_db)):
    """查詢使用者的所有技能"""
    try:
        actual_id = await resolve_user_id(user_id, supabase)
        return await skill_service.get_user_skills(supabase, actual_id)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("")
async def add_user_skill(payload: dict, supabase: Client = Depends(get_db)):
    """新增單一技能"""
    try:
        user_id = payload.get("user_id")
        skill_name = payload.get("skill_name")
        category = payload.get("category", "domain")
        actual_id = await resolve_user_id(user_id, supabase)
        return await skill_service.add_user_skill(supabase, actual_id, skill_name, category)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.delete("/{id}")
async def delete_user_skill(id: int, supabase: Client = Depends(get_db)):
    """刪除使用者技能"""
    try:
        return await skill_service.delete_user_skill(supabase, id)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
