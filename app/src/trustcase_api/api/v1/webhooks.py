import logging
from fastapi import APIRouter, Request, HTTPException, Depends
from supabase import Client
from src.trustcase_api.core.config import settings
from src.trustcase_api.api.deps import get_db

try:
    from svix.webhooks import Webhook
except ImportError:
    # 預防沒有安裝 svix
    pass

logger = logging.getLogger(__name__)

router = APIRouter()

@router.post("/clerk")
async def clerk_webhook(request: Request, supabase: Client = Depends(get_db)):
    """
    處理 Clerk 使用者事件 Webhook
    """
    headers = request.headers
    payload = await request.body()
    
    # 驗證 Webhook
    try:
        wh = Webhook(settings.CLERK_WEBHOOK_SECRET)
        msg = wh.verify(payload, headers)
    except Exception as e:
        logger.error(f"Webhook 驗證失敗: {e}")
        raise HTTPException(status_code=400, detail="Webhook 驗證失敗，請檢查 Secret")

    event_type = msg.get("type")
    data = msg.get("data", {})

    if event_type == "user.created":
        clerk_id = data.get("id") 
        emails = data.get("email_addresses", [])
        primary_email = emails[0].get("email_address") if emails else "test@example.com"
        first_name = data.get("first_name", "新使用者")

        try:
            new_user = {
                "clerk_user_id": clerk_id,
                "email": primary_email,
                "display_name": first_name
            }
            
            supabase.table("users").insert(new_user).execute()
            return {"status": "success", "user_id": clerk_id}

        except Exception as e:
            logger.error(f"資料庫寫入失敗: {e}")
            raise HTTPException(status_code=500, detail="Database error")

    return {"status": "ignored_event"}
