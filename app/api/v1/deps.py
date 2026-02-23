from fastapi import Depends, HTTPException
from core.auth import verify_clerk_token
from core.database import supabase
from models.user import IdentityType

def get_current_user(token_payload: dict = Depends(verify_clerk_token)) -> dict:
    """
    獲取當前登入的使用者資訊
    從 JWT token 中提取 clerk_id 並查詢資料庫
    """
    clerk_id = token_payload.get("sub")
    if not clerk_id:
        raise HTTPException(status_code=401, detail="Invalid token payload: missing sub (clerk_id)")

    # Fetch user from database
    response = supabase.table("users").select("*").eq("clerk_user_id", clerk_id).execute()
    if not response.data:
        raise HTTPException(status_code=401, detail="User not found in system")
    
    user = response.data[0]
    
    # Optional: check if user is active / deleted
    if not user.get("is_active"):
        raise HTTPException(status_code=403, detail="User account is deactivated")
    if user.get("deleted_at"):
        raise HTTPException(status_code=403, detail="User account has been deleted")
        
    return user

def require_client(current_user: dict = Depends(get_current_user)) -> dict:
    """
    限制僅允許業主（Client）或雙重身分（Hybrid）存取
    """
    identity = current_user.get("identity_type")
    if identity not in [IdentityType.CLIENT.value, IdentityType.HYBRID.value]:
        raise HTTPException(status_code=403, detail="Insufficient permissions. Please switch to Client identity.")
    return current_user

def require_freelancer(current_user: dict = Depends(get_current_user)) -> dict:
    """
    限制僅允許接案者（Freelancer）或雙重身分（Hybrid）存取
    """
    identity = current_user.get("identity_type")
    if identity not in [IdentityType.FREELANCER.value, IdentityType.HYBRID.value]:
        raise HTTPException(status_code=403, detail="Insufficient permissions. Please register as a Freelancer.")
    return current_user
