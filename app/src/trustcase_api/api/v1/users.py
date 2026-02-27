from fastapi import APIRouter, HTTPException, Body, Depends
from supabase import Client
from src.trustcase_api.api.deps import get_db

router = APIRouter()

@router.get("/{user_id}")
async def get_user_by_id(user_id: str, supabase: Client = Depends(get_db)):
    """
    獲取特定使者資料
    """
    try:
        result = supabase.table("users").select("*").eq("id", user_id).single().execute()
        
        if not result.data:
            raise HTTPException(status_code=404, detail="找不到該 ID 的使用者")
            
        return result.data
        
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
    supabase: Client = Depends(get_db)
):
    """
    更新使用者個人檔案資料
    """
    update_data = {
        "display_name": display_name,
        "bio": bio,
        "phone": phone,
        "location": location,
        "timezone": timezone,
    }

    filtered_data = {k: v for k, v in update_data.items() if v is not None}

    if not filtered_data:
        return {"message": "沒有偵測到變動內容"}

    try:
        result = supabase.table("users").update(filtered_data).eq("id", user_id).execute()
        return {"message": "更新成功", "updated_fields": list(filtered_data.keys()), "data": result.data}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
    

@router.post("/{user_id}/role")
async def update_user_professional_role(
    user_id: str, 
    payload: dict = Body(...),
    supabase: Client = Depends(get_db)
):
    """
    更新使用者職業角色
    前端傳入 {"role": "freelancer_role_string"}
    後端根據 role 尋找對應的 skill_id 並更新使用者技能
    """
    role_name = payload.get("role")
    new_skill_id = payload.get("skill_id")
    
    if not role_name and not new_skill_id:
        raise HTTPException(status_code=400, detail="缺少 role 或 skill_id")

    try:
        # 如果前端傳入 role (字串)，我們需要找到或建立對應的 skill_id
        if role_name and not new_skill_id:
            skill_res = supabase.table("skills").upsert({
                "name": role_name,
                "category": "professional_role"
            }, on_conflict="name").execute()
            
            if not skill_res.data:
                raise HTTPException(status_code=404, detail="無法處理該職業名稱")
            
            new_skill_id = skill_res.data[0]["id"]

        # 1. 找出所有屬於 'professional_role' 的技能 ID
        role_skills_res = supabase.table("skills").select("id").eq("category", "professional_role").execute()
        role_ids = [r["id"] for r in role_skills_res.data]

        # 2. 刪除該使用者在 user_skills 中既存的職業記錄
        if role_ids:
            supabase.table("user_skills") \
                .delete() \
                .eq("user_id", user_id) \
                .in_("skill_id", role_ids) \
                .execute()

        # 3. 插入新的職業記錄
        supabase.table("user_skills").insert({
            "user_id": user_id,
            "skill_id": new_skill_id
        }).execute()
        
        return {"message": "職業已更新", "role": role_name, "skill_id": new_skill_id}
        
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
