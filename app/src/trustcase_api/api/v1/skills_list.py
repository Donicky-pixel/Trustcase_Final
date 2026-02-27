from typing import Optional
from fastapi import APIRouter, HTTPException, Depends
from supabase import Client
from src.trustcase_api.api.deps import get_db

router = APIRouter()

@router.get("")
async def get_all_skills(
    category: Optional[str] = None,
    supabase: Client = Depends(get_db)
):
    try:
        query = supabase.table("skills").select("id, name, category").eq("is_verified", True)
        if category:
            query = query.eq("category", category)
        result = query.order("name").execute()
        return result.data
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))