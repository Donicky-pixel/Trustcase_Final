# ============================================================
# TrustCase API - DeliverableService (交付物管理)
# 對應 EVA DB: deliverables + attachments
#
# deliverables:
#   id(uuid), milestone_id, submitted_by, version, is_latest,
#   type, url, filename, file_size, description, attachment_id, created_at
#
# attachments:
#   id(uuid), attachable_type, attachable_id, uploaded_by,
#   filename, original_filename, file_size, mime_type, storage_path,
#   storage_provider, sha256(hex64), metadata, virus_scanned, created_at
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

_store: dict[str, dict] = {}

ALLOWED_TYPES = {
    "application/zip", "application/pdf",
    "image/png", "image/jpeg",
    "video/mp4", "application/octet-stream",
}
MAX_FILE_SIZE = 50 * 1024 * 1024


def _gen_id(prefix: str) -> str:
    return f"{prefix}_{uuid.uuid4().hex[:12]}"

def _now() -> str:
    return datetime.now(timezone.utc).isoformat()

def _db() -> bool:
    return is_connected()


async def submit(
    milestone_id: str,
    user_id: str,
    file_content: bytes,
    file_name: str,
    mime_type: str,
    description: str = "",
) -> dict:
    if len(file_content) > MAX_FILE_SIZE:
        raise ApiError(400, "validation_error", "file_too_large",
                       f"檔案大小超過上限 50MB")

    if mime_type not in ALLOWED_TYPES:
        raise ApiError(400, "validation_error", "invalid_file_type",
                       f"不支援的檔案類型: {mime_type}")

    # SHA-256 (64-char hex, no prefix — EVA schema constraint)
    sha256_hash = hashlib.sha256(file_content).hexdigest()
    storage_path = f"deliverables/{milestone_id}/{uuid.uuid4().hex[:8]}_{file_name}"

    if _db():
        # 1. Create attachment record
        attachment_row = {
            "attachable_type": "deliverable",
            "attachable_id": milestone_id,
            "uploaded_by": user_id,
            "filename": file_name,
            "original_filename": file_name,
            "file_size": len(file_content),
            "mime_type": mime_type,
            "storage_path": storage_path,
            "storage_provider": "s3",
            "sha256": sha256_hash,
            "virus_scanned": False,
        }
        att_resp = supabase.table("attachments").insert(attachment_row).execute()
        attachment_id = att_resp.data[0]["id"] if att_resp.data else None

        # 2. Get next version
        existing = supabase.table("deliverables").select("version") \
            .eq("milestone_id", milestone_id).execute()
        next_version = max([d["version"] for d in (existing.data or [])], default=0) + 1

        # 3. Create deliverable record (is_latest set by trigger)
        dlv_row = {
            "milestone_id": milestone_id,
            "submitted_by": user_id,
            "version": next_version,
            "type": mime_type,
            "url": storage_path,
            "filename": file_name,
            "file_size": len(file_content),
            "description": description,
            "attachment_id": attachment_id,
        }
        dlv_resp = supabase.table("deliverables").insert(dlv_row).execute()
        delivery_id = dlv_resp.data[0]["id"] if dlv_resp.data else _gen_id("dlv")

        logger.info(f"[Deliverable] ✅ {delivery_id} v{next_version} in DB (sha256: {sha256_hash[:16]}...)")
    else:
        delivery_id = _gen_id("dlv")
        record = {
            "id": delivery_id,
            "milestone_id": milestone_id,
            "submitted_by": user_id,
            "file_name": file_name,
            "file_size": len(file_content),
            "mime_type": mime_type,
            "storage_path": storage_path,
            "sha256": sha256_hash,
            "description": description,
            "status": "submitted",
            "submitted_at": _now(),
        }
        _store[delivery_id] = record

    await audit.log_action("system", user_id, "delivery_submitted", {
        "delivery_id": delivery_id,
        "milestone_id": milestone_id,
        "file_name": file_name,
        "file_size": len(file_content),
        "sha256": sha256_hash,
        "mime_type": mime_type,
    })

    return {
        "id": delivery_id,
        "milestone_id": milestone_id,
        "status": "submitted",
        "delivery": {
            "storage_path": storage_path,
            "file_name": file_name,
            "file_size": len(file_content),
            "sha256": sha256_hash,
        },
        "submitted_at": _now(),
    }


async def verify_hash(delivery_id: str) -> dict:
    if _db():
        # Use EVA's RPC or join deliverables + attachments
        resp = supabase.table("deliverables").select("*, attachments(sha256)") \
            .eq("id", delivery_id).execute()
        if not resp.data:
            raise NotFoundError("Deliverable")

        dlv = resp.data[0]
        stored_hash = None
        if dlv.get("attachments"):
            att = dlv["attachments"]
            if isinstance(att, list) and att:
                stored_hash = att[0].get("sha256")
            elif isinstance(att, dict):
                stored_hash = att.get("sha256")

        return {
            "delivery_id": delivery_id,
            "sha256": stored_hash or "unknown",
            "has_hash": stored_hash is not None,
            "verified_at": _now(),
        }
    else:
        record = _store.get(delivery_id)
        if not record:
            raise NotFoundError("Deliverable")
        return {
            "delivery_id": delivery_id,
            "sha256": record.get("sha256", "unknown"),
            "has_hash": bool(record.get("sha256")),
            "verified_at": _now(),
        }


async def get_by_id(delivery_id: str) -> Optional[dict]:
    if _db():
        resp = supabase.table("deliverables").select("*") \
            .eq("id", delivery_id).execute()
        return resp.data[0] if resp.data else None
    return _store.get(delivery_id)


async def get_by_milestone(milestone_id: str) -> list[dict]:
    if _db():
        resp = supabase.table("deliverables").select("*") \
            .eq("milestone_id", milestone_id) \
            .order("version", desc=True).execute()
        return resp.data or []
    return [r for r in _store.values() if r["milestone_id"] == milestone_id]


def _clear():
    _store.clear()
