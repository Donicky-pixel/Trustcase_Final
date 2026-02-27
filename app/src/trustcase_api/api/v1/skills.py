from fastapi import APIRouter, HTTPException, Depends
from supabase import Client
from src.trustcase_api.api.deps import get_db
# 這裡記得確保妳的 UserSkillsUpdate 有包含單筆新增所需的 schema，或者暫時用 dict
from src.trustcase_api.schemas.skills import UserSkillsUpdate 
from typing import Optional

router = APIRouter()

@router.get("")
async def get_all_skills(
    category: Optional[str] = None,
    supabase: Client = Depends(get_db)
):
    try:
        query = supabase.table("skills").select("*").eq("is_verified", True)

        if category:
            query = query.eq("category", category)

        result = query.order("name").execute()
        return result.data

    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


# 1. 查詢使用者技能 (GET /api/v1/user_skills/{user_id})
@router.get("/{user_id}")
async def get_user_skills(user_id: str, supabase: Client = Depends(get_db)):
    try:
        result = supabase.table("user_skills") \
            .select("*, skills(name, category)") \
            .eq("user_id", user_id) \
            .execute()
        return result.data
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

# 2. 🔥 新增單一技能 (POST /api/v1/user_skills)
# 注意：這裡就是對應前端 handleAddSkill 的門牌
@router.post("") 
async def add_user_skill(payload: dict, supabase: Client = Depends(get_db)):
    try:
        user_id = payload.get("user_id")
        skill_name = payload.get("skill_name")
        category = payload.get("category", "domain")

        # Step A: 檢查或建立該技能
        skill_res = supabase.table("skills").upsert({
            "name": skill_name,
            "category": category
        }, on_conflict="name").execute()

        if not skill_res.data:
            raise HTTPException(status_code=404, detail="無法處理該技能名稱")
        
        # 拿到對應的 skill_id (整數)
        skill_id = skill_res.data[0]["id"]

        # Step B: 建立關聯
        result = supabase.table("user_skills").insert({
            "user_id": user_id,
            "skill_id": skill_id
        }).execute()

        return {"status": "success", "data": result.data[0]}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

# 3. 🔥 刪除單一技能 (DELETE /api/v1/user_skills/{id})
@router.delete("/{id}")
async def delete_user_skill(id: int, supabase: Client = Depends(get_db)):
    try:
        # 這裡的 id 是 user_skills 表裡的 PK (自增 id)
        supabase.table("user_skills").delete().eq("id", id).execute()
        return {"status": "success", "message": "技能已移除"}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

# @router.put("/{user_id}")
# async def update_all_user_skills(user_id: str, data: UserSkillsUpdate, supabase: Client = Depends(get_db)):
#     """
#     批次更新使用者技能
#     """
#     try:
#         # 先清空該使用者舊有的技能連結
#         supabase.table("user_skills").delete().eq("user_id", user_id).execute()

#         final_skill_ids = []

#         for item in data.skills:
#             if item.skill_id:
#                 final_skill_ids.append(item.skill_id)
#             elif item.name:
#                 # 建立新技能
#                 new_skill = supabase.table("skills").upsert({
#                     "name": item.name,
#                     "category": item.category or "specialization"
#                 }, on_conflict="name").execute()
                
#                 if new_skill.data:
#                     final_skill_ids.append(new_skill.data[0]["id"])

#         if final_skill_ids:
#             new_relations = [
#                 {"user_id": user_id, "skill_id": sid}
#                 for sid in list(set(final_skill_ids))
#             ]
#             supabase.table("user_skills").insert(new_relations).execute()

#         return {"status": "更新成功", "added_count": len(final_skill_ids)}

#     except Exception as e:
#         raise HTTPException(status_code=400, detail=str(e))
