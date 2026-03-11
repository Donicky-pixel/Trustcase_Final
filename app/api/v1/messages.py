# ============================================================
# TrustCase API - Project Messages (專案討論區)
# 對應 DB: project_messages
#
# project_messages:
#   id(uuid), project_id, sender_id, content, attachments, created_at
# ============================================================

import logging
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from typing import Optional

from api.v1.deps import get_current_user
from core.database import supabase, is_connected
from services import audit

logger = logging.getLogger(__name__)
router = APIRouter()


class MessageCreate(BaseModel):
    content: str
    attachment_url: Optional[str] = None


def _now() -> str:
    return datetime.now(timezone.utc).isoformat()


async def _check_project_member(project_id: str, user_id: str):
    """確認使用者是此專案的 client 或 freelancer"""
    if not is_connected():
        return  # 離線模式跳過驗證
    resp = supabase.table("projects") \
        .select("client_id, freelancer_id") \
        .eq("id", project_id).limit(1).execute()
    if not resp.data:
        raise HTTPException(status_code=404, detail="Project not found")
    project = resp.data[0]
    if project.get("client_id") != user_id and project.get("freelancer_id") != user_id:
        raise HTTPException(status_code=403, detail="Only project members can access messages")


@router.get("/projects/{project_id}/messages")
async def list_messages(
    project_id: str,
    current_user: dict = Depends(get_current_user),
):
    """取得專案討論區訊息列表"""
    user_id = current_user["id"]
    await _check_project_member(project_id, user_id)

    if is_connected():
        resp = supabase.table("project_messages") \
            .select("id, project_id, sender_id, content, attachments, created_at") \
            .eq("project_id", project_id) \
            .order("created_at", desc=False) \
            .execute()
        messages = resp.data or []

        # 補上 sender 資訊
        sender_ids = list({m["sender_id"] for m in messages})
        sender_map = {}
        if sender_ids:
            users_resp = supabase.table("users") \
                .select("id, display_name, avatar_url") \
                .in_("id", sender_ids).execute()
            for u in (users_resp.data or []):
                sender_map[u["id"]] = u

        for m in messages:
            sender = sender_map.get(m["sender_id"], {})
            m["sender"] = {
                "id": m["sender_id"],
                "display_name": sender.get("display_name", "未知"),
                "avatar_url": sender.get("avatar_url"),
            }
    else:
        messages = []

    return {"messages": messages, "total": len(messages)}


@router.post("/projects/{project_id}/messages", status_code=201)
async def create_message(
    project_id: str,
    body: MessageCreate,
    current_user: dict = Depends(get_current_user),
):
    """發送專案討論訊息"""
    user_id = current_user["id"]

    if not body.content.strip():
        raise HTTPException(status_code=400, detail="Message content cannot be empty")

    await _check_project_member(project_id, user_id)

    if is_connected():
        row = {
            "project_id": project_id,
            "sender_id": user_id,
            "content": body.content.strip(),
            "attachments": [body.attachment_url] if body.attachment_url else [],
        }
        resp = supabase.table("project_messages").insert(row).execute()
        if not resp.data:
            raise HTTPException(status_code=500, detail="Failed to save message")
        message = resp.data[0]

        # 補 sender 資訊
        message["sender"] = {
            "id": user_id,
            "display_name": current_user.get("display_name", "未知"),
            "avatar_url": current_user.get("avatar_url"),
        }
    else:
        # 離線模式回傳 mock
        message = {
            "id": f"msg_{user_id[:8]}_{_now()}",
            "project_id": project_id,
            "sender_id": user_id,
            "content": body.content.strip(),
            "attachments": [],
            "created_at": _now(),
            "sender": {
                "id": user_id,
                "display_name": current_user.get("display_name", "未知"),
                "avatar_url": None,
            },
        }

    await audit.log_action(project_id, user_id, "message_sent", {
        "content_length": len(body.content),
    })

    return message