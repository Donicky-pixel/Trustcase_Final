from fastapi import Depends, HTTPException
from core.auth import verify_clerk_token
<<<<<<< HEAD
from core.database import get_supabase, refresh_supabase
=======
from core.database import supabase
>>>>>>> origin/trustcase_dev_v2
from models.user import IdentityType
from datetime import datetime, timezone
import postgrest # 捕捉 supabase 錯誤用

def get_current_user(token_payload: dict = Depends(verify_clerk_token)) -> dict:
    clerk_id = token_payload.get("sub")
    if not clerk_id:
        raise HTTPException(status_code=401, detail="Invalid token payload")

<<<<<<< HEAD
    db = get_supabase()

    # 1. 嘗試從資料庫撈取（retry 兩次，第一次失敗重建 client 應對 httpx stale connection）
    last_exc = None
    response = None
    for attempt in range(3):
        try:
            response = db.table("users").select("*").eq("clerk_user_id", clerk_id).execute()
            last_exc = None
            break
        except Exception as e:
            last_exc = e
            if attempt < 2:
                db = refresh_supabase()  # 重建 client，清除 stale connection
    if last_exc is not None:
        raise HTTPException(status_code=503, detail=f"Database unavailable: {last_exc}")

    # 2. 如果資料庫沒人，自動建立 (JIT Provisioning)
    if not response.data:
        email = token_payload.get("email") or ""

        new_user_data = {
            "clerk_user_id": clerk_id,
            "email": email,
            "identity_type": IdentityType.CLIENT.value,  # 小寫 'client'，符合 DB enum
            "is_active": True,
        }

        try:
            insert_response = db.table("users").insert(new_user_data).execute()
            user = insert_response.data[0]
            print(f"DEBUG: 新用戶自動註冊完成 - {clerk_id}")

        except postgrest.exceptions.APIError as e:
            # 處理 Race Condition: 如果併發導致重複插入，攔截錯誤並重新撈取
            if "duplicate key value violates unique constraint" in str(e):
                retry_response = db.table("users").select("*").eq("clerk_user_id", clerk_id).execute()
                if retry_response.data:
                    user = retry_response.data[0]
                else:
                    raise HTTPException(status_code=503, detail="Database sync conflict")
            else:
                raise HTTPException(status_code=400, detail=str(e))
=======
    # 1. 嘗試從資料庫撈取
    response = supabase.table("users").select("*").eq("clerk_user_id", clerk_id).execute()
    
    # 2. 如果資料庫沒人，自動建立 (JIT Provisioning)
    if not response.data:
        email = token_payload.get("email") or ""
        
        new_user_data = {
            "clerk_user_id": clerk_id,
            "email": email,
            "identity_type": "CLIENT", # 建議寫純字串或確保 Enum 能被 JSON 序列化
            "is_active": True,
            # created_at 建議讓 Supabase DB 自己帶預設值，這裡就不傳了
            # 如果硬要傳，請用: "created_at": datetime.now(timezone.utc).isoformat()
        }
        
        try:
            insert_response = supabase.table("users").insert(new_user_data).execute()
            user = insert_response.data[0]
            print(f"DEBUG: 新用戶自動註冊完成 - {clerk_id}")
            
        except postgrest.exceptions.APIError as e:
            # 處理 Race Condition: 如果併發導致重複插入，攔截錯誤並重新撈取
            if "duplicate key value violates unique constraint" in str(e):
                retry_response = supabase.table("users").select("*").eq("clerk_user_id", clerk_id).execute()
                if retry_response.data:
                    user = retry_response.data[0]
                else:
                    raise HTTPException(status_code=500, detail="Database sync conflict")
            else:
                raise HTTPException(status_code=500, detail=str(e))
>>>>>>> origin/trustcase_dev_v2
    else:
        user = response.data[0]
    
    # 3. 檢查狀態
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
