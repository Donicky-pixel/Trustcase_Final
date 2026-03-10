"""
使用者服務層 (User Service)
業務邏輯：查詢與更新使用者個人資料、職業角色
"""
from supabase import Client
from fastapi import HTTPException


async def get_user_by_id(supabase: Client, actual_id: str) -> dict:
    """透過 UUID 查詢使用者資料"""
    result = supabase.table("users").select("*").eq("id", actual_id).maybe_single().execute()
    if not result.data:
        raise HTTPException(status_code=404, detail="找不到該 ID 的使用者")
    return result.data


async def update_user_profile(supabase: Client, actual_id: str, update_data: dict) -> dict:
    """更新使用者個人資料（只更新有傳入的欄位）"""
    filtered_data = {k: v for k, v in update_data.items() if v is not None}
    if not filtered_data:
        return {"message": "沒有偵測到變動內容"}
    result = supabase.table("users").update(filtered_data).eq("id", actual_id).execute()
    return {"message": "更新成功", "updated_fields": list(filtered_data.keys()), "data": result.data}


async def update_user_professional_role(
    supabase: Client, actual_id: str, role_name: str | None, new_skill_id: str | None
) -> dict:
    """更新使用者的職業角色 (professional_role 技能)"""
    if not role_name and not new_skill_id:
        raise HTTPException(status_code=400, detail="缺少 role 或 skill_id")

    if role_name and not new_skill_id:
        skill_res = supabase.table("skills").upsert(
            {"name": role_name, "category": "professional_role"},
            on_conflict="name"
        ).execute()
        if not skill_res.data:
            raise HTTPException(status_code=404, detail="無法處理該職業名稱")
        new_skill_id = skill_res.data[0]["id"]

    # 找出所有 professional_role 的 skill IDs，並刪除使用者舊有的職業記錄
    role_skills_res = supabase.table("skills").select("id").eq("category", "professional_role").execute()
    role_ids = [r["id"] for r in role_skills_res.data]
    if role_ids:
        supabase.table("user_skills").delete().eq("user_id", actual_id).in_("skill_id", role_ids).execute()

    # 插入新的職業記錄
    supabase.table("user_skills").insert({"user_id": actual_id, "skill_id": new_skill_id}).execute()
    return {"message": "職業已更新", "role": role_name, "skill_id": new_skill_id}
