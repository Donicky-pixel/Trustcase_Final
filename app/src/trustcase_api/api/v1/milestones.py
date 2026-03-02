from fastapi import APIRouter, HTTPException, Depends
from supabase import Client
from src.trustcase_api.api.deps import get_db
from src.trustcase_api.services import milestone_service

router = APIRouter()


@router.patch("/{milestone_id}/status")
async def update_milestone_status(
    milestone_id: str,
    status: str,
    supabase: Client = Depends(get_db),
):
    """更新里程碑狀態"""
    try:
        return await milestone_service.update_milestone_status(supabase, milestone_id, status)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))