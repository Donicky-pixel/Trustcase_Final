from fastapi import APIRouter, HTTPException, Query, Depends
from supabase import Client
from src.trustcase_api.api.deps import get_db
from src.trustcase_api.services import talent_service

router = APIRouter()


@router.get("")
async def get_talent_pool(
    skip: int = Query(0, ge=0),
    limit: int = Query(20, le=100),
    supabase: Client = Depends(get_db),
):
    try:
        return await talent_service.get_talent_pool(supabase, skip, limit)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/{talent_id}")
async def get_talent_detail(
    talent_id: str,
    supabase: Client = Depends(get_db),
):
    try:
        data = await talent_service.get_talent_detail(supabase, talent_id)
        if data is None:
            raise HTTPException(status_code=404, detail="Talent not found")
        return data
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))