from fastapi import APIRouter, Depends, HTTPException, Body
from typing import Optional
from core.database import supabase
from core.auth import verify_clerk_token
from schemas.user import UserResponse, UserSyncRequest, UserIdentityUpdateRequest
from models.user import IdentityType

api_router_users = APIRouter()

@api_router_users.post("/sync", response_model=UserResponse)
async def sync_user(
    data: UserSyncRequest,
    token_payload: dict = Depends(verify_clerk_token)
):
    """
    前端登入或註冊後主動觸發的同步 API。
    如果使用者在 Supabase 不存在，就建立；如果存在，就更新或直接回傳。
    """
    clerk_id = token_payload.get("sub")
    if not clerk_id:
        raise HTTPException(status_code=401, detail="Invalid token payload: missing sub (clerk_id)")

    real_name = f"{data.first_name or ''} {data.last_name or ''}".strip()

    # 查詢是否存在
    response = supabase.table("users").select("*").eq("clerk_user_id", clerk_id).execute()
    
    if not response.data:
        # 建立新使用者
        user_data = {
            "clerk_user_id": clerk_id,
            "email": data.email,
            "real_name": real_name,
            "avatar_url": data.image_url,
            "system_role": "user",
            "identity_type": "client", # 預設身分
            "kyc_status": "unverified",
            "is_active": True
        }
        res = supabase.table("users").insert(user_data).execute()
        if not res.data:
            raise HTTPException(status_code=500, detail="Failed to create user in database")
        return res.data[0]
    else:
        # 已存在，更新基本資訊
        update_data = {
            "email": data.email,
            "real_name": real_name,
            "avatar_url": data.image_url
        }
        res = supabase.table("users").update(update_data).eq("clerk_user_id", clerk_id).execute()
        return res.data[0]


@api_router_users.patch("/identity", response_model=UserResponse)
async def update_identity(
    data: UserIdentityUpdateRequest,
    token_payload: dict = Depends(verify_clerk_token)
):
    """
    允許已登入的使用者切換自身的身分 (Client / Freelancer / Hybrid)
    """
    clerk_id = token_payload.get("sub")
    if not clerk_id:
        raise HTTPException(status_code=401, detail="Invalid token payload")

    response = supabase.table("users").update({
        "identity_type": data.identity_type.value
    }).eq("clerk_user_id", clerk_id).execute()

    if not response.data:
        raise HTTPException(status_code=404, detail="User not found")

    return response.data[0]
