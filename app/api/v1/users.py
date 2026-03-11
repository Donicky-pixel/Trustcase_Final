from fastapi import APIRouter, HTTPException, Body, Depends
from supabase import Client
from api.deps import get_db, resolve_user_id
<<<<<<< HEAD
from api.v1.deps import get_current_user
=======
>>>>>>> origin/trustcase_dev_v2
from services import user_service
from core.database import supabase
from core.auth import verify_clerk_token
from schemas.user import UserResponse, UserSyncRequest, UserIdentityUpdateRequest

api_router_users = APIRouter()


@api_router_users.get("/{user_id}")
<<<<<<< HEAD
async def get_user_by_id(user_id: str, supabase: Client = Depends(get_db), current_user: dict = Depends(get_current_user)):
=======
async def get_user_by_id(user_id: str, supabase: Client = Depends(get_db)):
>>>>>>> origin/trustcase_dev_v2
    """獲取特定使用者資料"""
    try:
        actual_id = await resolve_user_id(user_id, supabase)
        return await user_service.get_user_by_id(supabase, actual_id)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@api_router_users.patch("/{user_id}")
async def update_user_profile(
    user_id: str,
    display_name: str = Body(None),
    bio: str = Body(None),
    phone: str = Body(None),
    location: str = Body(None),
    timezone: str = Body(None),
    supabase: Client = Depends(get_db),
<<<<<<< HEAD
    current_user: dict = Depends(get_current_user),
):
    """更新使用者個人檔案資料"""
    actual_id = await resolve_user_id(user_id, supabase)
    if actual_id != current_user["id"]:
        raise HTTPException(status_code=403, detail="Cannot modify another user's profile")
=======
):
    """更新使用者個人檔案資料"""
    actual_id = await resolve_user_id(user_id, supabase)
>>>>>>> origin/trustcase_dev_v2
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


@api_router_users.post("/{user_id}/role")
async def update_user_professional_role(
    user_id: str,
    payload: dict = Body(...),
    supabase: Client = Depends(get_db),
<<<<<<< HEAD
    current_user: dict = Depends(get_current_user),
):
    """更新使用者職業角色"""
    actual_id = await resolve_user_id(user_id, supabase)
    if actual_id != current_user["id"]:
        raise HTTPException(status_code=403, detail="Cannot modify another user's role")
=======
):
    """更新使用者職業角色"""
    actual_id = await resolve_user_id(user_id, supabase)
>>>>>>> origin/trustcase_dev_v2
    role_name = payload.get("role")
    new_skill_id = payload.get("skill_id")
    try:
        return await user_service.update_user_professional_role(
            supabase, actual_id, role_name, new_skill_id
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@api_router_users.post("/sync", response_model=UserResponse)
async def sync_user(
    data: UserSyncRequest, token_payload: dict = Depends(verify_clerk_token)
):
    """
    前端登入或註冊後主動觸發的同步 API。
    如果使用者在 Supabase 不存在，就建立；如果存在，就更新或直接回傳。
    """
    clerk_id = token_payload.get("sub")
    if not clerk_id:
        raise HTTPException(
            status_code=401, detail="Invalid token payload: missing sub (clerk_id)"
        )

    real_name = f"{data.first_name or ''} {data.last_name or ''}".strip()

    # 查詢是否存在
    response = (
        supabase.table("users").select("*").eq("clerk_user_id", clerk_id).execute()
    )

    if not response.data:
        # 建立新使用者
        user_data = {
            "clerk_user_id": clerk_id,
            "email": data.email,
            "real_name": real_name,
            "avatar_url": data.image_url,
            "system_role": "user",
            "identity_type": "client",  # 預設身分
            "kyc_status": "unverified",
            "is_active": True,
        }
        res = supabase.table("users").insert(user_data).execute()
        if not res.data:
            raise HTTPException(
                status_code=500, detail="Failed to create user in database"
            )
        return res.data[0]
    else:
        # 已存在，更新基本資訊
        update_data = {
            "email": data.email,
            "real_name": real_name,
            "avatar_url": data.image_url,
        }
        res = (
            supabase.table("users")
            .update(update_data)
            .eq("clerk_user_id", clerk_id)
            .execute()
        )
        return res.data[0]


@api_router_users.patch("/identity", response_model=UserResponse)
async def update_identity(
    data: UserIdentityUpdateRequest, token_payload: dict = Depends(verify_clerk_token)
):
    """
    允許已登入的使用者切換自身的身分 (Client / Freelancer / Hybrid)
    """
    clerk_id = token_payload.get("sub")
    if not clerk_id:
        raise HTTPException(status_code=401, detail="Invalid token payload")

    response = (
        supabase.table("users")
        .update({"identity_type": data.identity_type.value})
        .eq("clerk_user_id", clerk_id)
        .execute()
    )

    if not response.data:
        raise HTTPException(status_code=404, detail="User not found")

    return response.data[0]
