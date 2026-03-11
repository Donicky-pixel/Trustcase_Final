"""
技能服務層 (Skill Service)
業務邏輯：查詢、新增、刪除使用者技能
"""
from supabase import Client
from fastapi import HTTPException
from typing import Optional


async def get_all_skills(supabase: Client, category: Optional[str] = None) -> list:
    """查詢所有已核准的技能，可依 category 篩選"""
    query = supabase.table("skills").select("*").eq("is_verified", True)
    if category:
<<<<<<< HEAD
        cats = [c.strip() for c in category.split(",")]
        or_filter = ",".join(f"category.eq.{c}" for c in cats)
        query = query.or_(or_filter)
=======
        query = query.eq("category", category)
>>>>>>> origin/trustcase_dev_v2
    result = query.order("name").execute()
    return result.data


async def get_user_skills(supabase: Client, actual_id: str) -> list:
    """查詢使用者的所有技能"""
    result = (
        supabase.table("user_skills")
        .select("*, skills(name, category)")
        .eq("user_id", actual_id)
        .execute()
    )
    return result.data


async def add_user_skill(supabase: Client, actual_id: str, skill_name: str, category: str) -> dict:
    """新增使用者技能，若技能不存在則先建立"""
    skill_res = supabase.table("skills").upsert(
        {"name": skill_name, "category": category},
        on_conflict="name"
    ).execute()
    if not skill_res.data:
        raise HTTPException(status_code=404, detail="無法處理該技能名稱")
    skill_id = skill_res.data[0]["id"]

    result = supabase.table("user_skills").insert({
        "user_id": actual_id,
        "skill_id": skill_id
    }).execute()
<<<<<<< HEAD
    record = result.data[0]
    return {
        "id": record["id"],
        "user_id": actual_id,
        "skill_id": skill_id,
        "skills": {"name": skill_name, "category": category}
    }
=======
    return {"status": "success", "data": result.data[0]}
>>>>>>> origin/trustcase_dev_v2


async def delete_user_skill(supabase: Client, skill_relation_id: int) -> dict:
    """刪除 user_skills 中的某一筆技能關聯"""
    supabase.table("user_skills").delete().eq("id", skill_relation_id).execute()
    return {"status": "success", "message": "技能已移除"}
