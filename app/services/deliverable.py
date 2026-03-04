# ============================================================
# TrustCase API - DeliverableService (交付物管理)
# 對應: TrustCase_PRD.md §US-TXN-002 交付物上傳
#
# 核心流程:
#   接案者上傳檔案 → 計算 SHA-256 Hash → 存入 S3
#   → 里程碑狀態變為 submitted (紅燈)
#   → 業主驗收 → 綠燈 → 釋放款項
#
# DB 表: milestone_deliveries (ZiPing migration)
# 雙模式: 有 Supabase → DB  |  沒有 → in-memory
# ============================================================

import uuid
import hashlib
import logging
from datetime import datetime, timezone
from typing import Optional

from core.database import supabase, is_connected
from core.errors import NotFoundError, ApiError
from services import audit

logger = logging.getLogger(__name__)


# ── In-memory fallback ───────────────────────────────────────

_store: dict[str, dict] = {}


# ── Constants ────────────────────────────────────────────────

ALLOWED_TYPES = {
    "application/zip", "application/pdf",
    "image/png", "image/jpeg",
    "video/mp4", "application/octet-stream",
}
MAX_FILE_SIZE = 50 * 1024 * 1024  # 50MB


# ── Helpers ──────────────────────────────────────────────────

def _gen_id(prefix: str) -> str:
    return f"{prefix}_{uuid.uuid4().hex[:12]}"


def _now() -> str:
    return datetime.now(timezone.utc).isoformat()


def _db() -> bool:
    return is_connected()


# ── 提交交付物 ───────────────────────────────────────────────

async def submit(
    milestone_id: str,
    user_id: str,
    file_content: bytes,
    file_name: str,
    mime_type: str,
    description: str = "",
) -> dict:
    """
    接案者上傳交付物

    前置:
    - 檔案 < 50MB
    - 檔案類型在白名單

    後置:
    - SHA-256 hash 計算存證
    - 審計日誌記錄 delivery_submitted
    - Phase 1: S3 上傳
    """
    # 驗證
    if len(file_content) > MAX_FILE_SIZE:
        raise ApiError(400, "validation_error", "file_too_large",
                       f"檔案大小超過上限 50MB (實際: {len(file_content) // 1024 // 1024}MB)")

    if mime_type not in ALLOWED_TYPES:
        raise ApiError(400, "validation_error", "invalid_file_type",
                       f"不支援的檔案類型: {mime_type}")

    # SHA-256 Hash (存證防篡改)
    content_hash = f"sha256:{hashlib.sha256(file_content).hexdigest()}"

    # Phase 0: mock S3 URL | Phase 1: 真的 S3 upload
    file_url = f"https://storage.trustcase.io/deliveries/{milestone_id}/{file_name}"

    if _db():
        row = {
            "milestone_id": milestone_id,
            "submitted_by": user_id,
            "description": description,
            "attachments": [file_url],
            "status": "submitted",
        }

        resp = supabase.table("milestone_deliveries").insert(row).execute()
        if not resp.data:
            raise ApiError(500, "server_error", "db_write_failed",
                           "Failed to save delivery record")
        record = resp.data[0]
        delivery_id = record["id"]

        # 補充 hash 等資訊到回傳 (DB 表沒有這些欄位，存在 audit payload)
        record["content_hash"] = content_hash
        record["file_name"] = file_name
        record["file_size"] = len(file_content)
        record["file_url"] = file_url

        logger.info(f"[Deliverable] ✅ {delivery_id} submitted in DB "
                     f"(hash: {content_hash[:24]}...)")
    else:
        delivery_id = _gen_id("dlv")
        record = {
            "id": delivery_id,
            "milestone_id": milestone_id,
            "submitted_by": user_id,
            "file_name": file_name,
            "file_size": len(file_content),
            "mime_type": mime_type,
            "file_url": file_url,
            "content_hash": content_hash,
            "description": description,
            "status": "submitted",
            "submitted_at": _now(),
        }
        _store[delivery_id] = record

        logger.info(f"[Deliverable] ✅ {delivery_id} submitted in-memory "
                     f"(hash: {content_hash[:24]}...)")

    await audit.log_action("system", user_id, "delivery_submitted", {
        "delivery_id": delivery_id,
        "milestone_id": milestone_id,
        "file_name": file_name,
        "file_size": len(file_content),
        "content_hash": content_hash,
        "mime_type": mime_type,
    })

    return {
        "id": delivery_id,
        "milestone_id": milestone_id,
        "status": "submitted",
        "delivery": {
            "file_url": file_url,
            "file_name": file_name,
            "file_size": len(file_content),
            "content_hash": content_hash,
        },
        "submitted_at": record.get("submitted_at", _now()),
    }


# ── 驗證 Hash (防篡改) ──────────────────────────────────────

async def verify_hash(delivery_id: str) -> dict:
    """
    驗證交付物 hash 是否與提交時一致

    Phase 0: 從 audit log 取 hash
    Phase 1: 重新從 S3 下載重算
    """
    if _db():
        resp = supabase.table("milestone_deliveries") \
            .select("*") \
            .eq("id", delivery_id) \
            .execute()
        if not resp.data:
            raise NotFoundError("Deliverable")

        # 從 audit_logs 找原始 hash
        audit_resp = supabase.table("audit_logs") \
            .select("payload") \
            .eq("action", "delivery_submitted") \
            .execute()

        content_hash = None
        for log in (audit_resp.data or []):
            if log.get("payload", {}).get("delivery_id") == delivery_id:
                content_hash = log["payload"].get("content_hash")
                break

        return {
            "delivery_id": delivery_id,
            "content_hash": content_hash or "unknown",
            "verified": content_hash is not None,
            "verified_at": _now(),
        }
    else:
        record = _store.get(delivery_id)
        if not record:
            raise NotFoundError("Deliverable")

        return {
            "delivery_id": delivery_id,
            "content_hash": record["content_hash"],
            "verified": True,
            "verified_at": _now(),
        }


# ── 查詢 ─────────────────────────────────────────────────────

async def get_by_id(delivery_id: str) -> Optional[dict]:
    if _db():
        resp = supabase.table("milestone_deliveries") \
            .select("*") \
            .eq("id", delivery_id) \
            .execute()
        return resp.data[0] if resp.data else None
    return _store.get(delivery_id)


async def get_by_milestone(milestone_id: str) -> list[dict]:
    if _db():
        resp = supabase.table("milestone_deliveries") \
            .select("*") \
            .eq("milestone_id", milestone_id) \
            .order("submitted_at", desc=True) \
            .execute()
        return resp.data or []
    return [r for r in _store.values() if r["milestone_id"] == milestone_id]


# ── Test utilities ───────────────────────────────────────────

def _clear():
    _store.clear()
