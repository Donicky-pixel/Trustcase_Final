from fastapi import APIRouter, HTTPException, Body, Depends
from supabase import Client
from src.trustcase_api.api.deps import get_db, resolve_user_id
from src.trustcase_api.services import user_service

router = APIRouter()


@router.get("/{user_id}")
async def get_user_by_id(user_id: str, supabase: Client = Depends(get_db)):
    """獲取特定使用者資料"""
    try:
        actual_id = await resolve_user_id(user_id, supabase)
        return await user_service.get_user_by_id(supabase, actual_id)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.patch("/{user_id}")
async def update_user_profile(
    user_id: str,
    display_name: str = Body(None),
    bio: str = Body(None),
    phone: str = Body(None),
    location: str = Body(None),
    timezone: str = Body(None),
    supabase: Client = Depends(get_db),
):
    """更新使用者個人檔案資料"""
    actual_id = await resolve_user_id(user_id, supabase)
    update_data = {
        "display_name": display_name,
        "bio": bio,
        "phone": phone,
        "location": location,
        "timezone": timezone,
    }
    try:
        return await user_service.update_user_profile(supabase, actual_id, update_data)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/{user_id}/role")
async def update_user_professional_role(
    user_id: str,
    payload: dict = Body(...),
    supabase: Client = Depends(get_db),
):
    """更新使用者職業角色"""
    actual_id = await resolve_user_id(user_id, supabase)
    role_name = payload.get("role")
    new_skill_id = payload.get("skill_id")
    try:
        return await user_service.update_user_professional_role(supabase, actual_id, role_name, new_skill_id)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
