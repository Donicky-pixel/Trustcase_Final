from typing import Optional
from fastapi import APIRouter, HTTPException, Depends
from supabase import Client
from api.deps import get_db

router = APIRouter()

@router.get("")
async def get_all_skills(
    category: Optional[str] = None,
    supabase: Client = Depends(get_db)
):
    try:
        query = supabase.table("skills").select("id, name, category").eq("is_verified", True)
        if category:
<<<<<<< HEAD
            cats = [c.strip() for c in category.split(",")]
            if len(cats) > 1:
                or_filter = ",".join(f"category.eq.{c}" for c in cats)
                query = query.or_(or_filter)
            else:
                query = query.eq("category", cats[0])
        result = query.order("name").execute()
        return result.data
    except Exception as e:
        import traceback
        traceback.print_exc()
=======
            query = query.eq("category", category)
        result = query.order("name").execute()
        return result.data
    except Exception as e:
>>>>>>> origin/trustcase_dev_v2
        raise HTTPException(status_code=400, detail=str(e))