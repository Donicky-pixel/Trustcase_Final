import os
from datetime import datetime
from fastapi import APIRouter, Request, HTTPException
from svix.webhooks import Webhook, WebhookVerificationError
from core.database import supabase

api_router_webhooks = APIRouter()

CLERK_WEBHOOK_SECRET = os.environ.get("CLERK_WEBHOOK_SECRET")

@api_router_webhooks.post("/webhooks/clerk")
async def clerk_webhook(request: Request):
    """
    Handle Clerk Webhooks for User Sync
    """
    if not CLERK_WEBHOOK_SECRET:
        raise HTTPException(status_code=500, detail="Webhook secret not configured")

    payload = await request.body()
    headers = request.headers
    
    svix_id = headers.get("svix-id")
    svix_timestamp = headers.get("svix-timestamp")
    svix_signature = headers.get("svix-signature")
    
    if not svix_id or not svix_timestamp or not svix_signature:
        raise HTTPException(status_code=400, detail="Missing svix headers")
        
    wh = Webhook(CLERK_WEBHOOK_SECRET)
    
    try:
        evt = wh.verify(payload, headers)
    except WebhookVerificationError as e:
        raise HTTPException(status_code=400, detail=f"Invalid webhook signature: {str(e)}")
        
    event_type = evt.get("type")
    data = evt.get("data", {})
    
    clerk_id = data.get("id")
    email_addresses = data.get("email_addresses", [])
    primary_email_id = data.get("primary_email_address_id")
    
    primary_email = ""
    for email_obj in email_addresses:
        if email_obj.get("id") == primary_email_id:
            primary_email = email_obj.get("email_address")
            break
                
    if event_type == "user.created":
            user_data = {
                "clerk_user_id": clerk_id,  # 確保這是在 Supabase 設為 Unique Key
                "email": primary_email,
                "real_name": real_name,
                "avatar_url": image_url,
                "system_role": "user",
                "identity_type": "client",
                "kyc_status": "unverified",
                "is_active": True
            }
            
            # 💡 使用 upsert: 如果 clerk_user_id 不存在就 Insert，存在就覆蓋 Update
            # 這樣就算 JIT 先建了半殘的資料，Webhook 到了也會把它補齊！
            supabase.table("users").upsert(
                user_data, 
                on_conflict="clerk_user_id"
            ).execute()
            
    elif event_type == "user.updated":
        update_data = {
            "email": primary_email,
            "real_name": real_name,
            "avatar_url": image_url,
            "updated_at": datetime.utcnow().isoformat()
        }
        supabase.table("users").update(update_data).eq("clerk_user_id", clerk_id).execute()
        
    elif event_type == "user.deleted": # User gets deleted in Clerk
        update_data = {
            "is_active": False,
            "deleted_at": datetime.utcnow().isoformat()
        }
        supabase.table("users").update(update_data).eq("clerk_user_id", clerk_id).execute()
        
    return {"success": True}
