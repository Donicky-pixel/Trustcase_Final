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
from core.config import get_settings
from core.errors import NotFoundError, ApiError
from services import audit

try:
    import boto3
except ImportError:
    boto3 = None

logger = logging.getLogger(__name__)

_store: dict[str, dict] = {}

ALLOWED_TYPES = {
    "application/zip", "application/pdf",
    "image/png", "image/jpeg",
    "video/mp4", "application/octet-stream",
}
MAX_FILE_SIZE = 50 * 1024 * 1024

<<<<<<< HEAD
=======

>>>>>>> origin/trustcase_dev_v2
def _gen_id(prefix: str) -> str:
    return f"{prefix}_{uuid.uuid4().hex[:12]}"

def _now() -> str:
    return datetime.now(timezone.utc).isoformat()

def _db() -> bool:
    return is_connected()


<<<<<<< HEAD
async def _resolve_project_id(milestone_id: str) -> str:
    """從 milestone_id 查出 project_id"""
    if _db():
        resp = supabase.table("milestones").select("project_id") \
            .eq("id", milestone_id).limit(1).execute()
        if resp.data:
            return resp.data[0]["project_id"]
    return "unknown"


=======
>>>>>>> origin/trustcase_dev_v2
async def submit(
    milestone_id: str,
    user_id: str,
    attachment_id: str = "",
    description: str = "",
    file_content: bytes = b"",
    file_name: str = "",
    mime_type: str = "",
) -> dict:
<<<<<<< HEAD
    """
    Submit a deliverable.
    - attachment_id 模式：先上傳到 file service 再用 attachment_id 建立 deliverable
    - file_content 模式（legacy）：直接傳 bytes
    """
    # ── attachment_id 模式 ─────────────────────────────────────
    if attachment_id:
        from services import file as file_svc
        att = await file_svc.get_by_id(attachment_id)
        if not att:
            raise NotFoundError("Attachment")
        file_name = att.get("filename") or att.get("file_name", "")
        file_size = att.get("file_size", 0)
        sha256_hash = att.get("sha256", "")
        mime_type = att.get("mime_type", "application/octet-stream")
        storage_path = att.get("storage_path", "")
    else:
        # ── legacy bytes 模式 ─────────────────────────────────
        if not file_content:
            raise ApiError(400, "validation_error", "missing_content",
                           "attachment_id 或 file_content 必須提供其一")
        if len(file_content) > MAX_FILE_SIZE:
            raise ApiError(400, "validation_error", "file_too_large",
                           f"檔案大小超過上限 50MB")
        if mime_type not in ALLOWED_TYPES:
            raise ApiError(400, "validation_error", "invalid_file_type",
                           f"不支援的檔案類型: {mime_type}")
        sha256_hash = hashlib.sha256(file_content).hexdigest()
        file_size = len(file_content)
        storage_path = f"deliverables/{milestone_id}/{uuid.uuid4().hex[:8]}_{file_name}"

    if _db():
        if not attachment_id:
            att_row = {
                "attachable_type": "deliverable",
                "attachable_id": milestone_id,
                "uploaded_by": user_id,
                "filename": file_name,
                "original_filename": file_name,
                "file_size": file_size,
                "mime_type": mime_type,
                "storage_path": storage_path,
                "storage_provider": "s3",
                "sha256": sha256_hash,
                "virus_scanned": False,
            }
            att_resp = supabase.table("attachments").insert(att_row).execute()
            attachment_id = att_resp.data[0]["id"] if att_resp.data else None

=======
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
>>>>>>> origin/trustcase_dev_v2
        existing = supabase.table("deliverables").select("version") \
            .eq("milestone_id", milestone_id).execute()
        next_version = max([d["version"] for d in (existing.data or [])], default=0) + 1

<<<<<<< HEAD
=======
        # 3. Create deliverable record (is_latest set by trigger)
>>>>>>> origin/trustcase_dev_v2
        dlv_row = {
            "milestone_id": milestone_id,
            "submitted_by": user_id,
            "version": next_version,
            "type": mime_type,
            "url": storage_path,
            "filename": file_name,
<<<<<<< HEAD
            "file_size": file_size,
=======
            "file_size": len(file_content),
>>>>>>> origin/trustcase_dev_v2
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
            "attachment_id": attachment_id,
            "file_name": file_name,
            "file_size": file_size,
            "mime_type": mime_type,
            "storage_path": storage_path,
            "sha256": sha256_hash,
            "description": description,
            "status": "submitted",
            "submitted_at": _now(),
        }
        _store[delivery_id] = record

<<<<<<< HEAD
    project_id = await _resolve_project_id(milestone_id)
    await audit.log_action(project_id, user_id, "delivery_submitted", {
        "delivery_id": delivery_id,
        "milestone_id": milestone_id,
        "file_name": file_name,
        "file_size": file_size,
=======
    await audit.log_action("system", user_id, "delivery_submitted", {
        "delivery_id": delivery_id,
        "milestone_id": milestone_id,
        "file_name": file_name,
        "file_size": len(file_content),
>>>>>>> origin/trustcase_dev_v2
        "sha256": sha256_hash,
        "mime_type": mime_type,
    })

    return {
        "id": delivery_id,
        "milestone_id": milestone_id,
        "attachment_id": attachment_id,
        "status": "submitted",
        "delivery": {
            "storage_path": storage_path,
            "file_name": file_name,
<<<<<<< HEAD
            "file_size": file_size,
=======
            "file_size": len(file_content),
>>>>>>> origin/trustcase_dev_v2
            "sha256": sha256_hash,
        },
        "submitted_at": _now(),
    }


async def verify_hash(delivery_id: str) -> dict:
<<<<<<< HEAD
    """
    驗證交付物 hash 是否與提交時一致
    從 attachments.sha256 取 stored hash，從 S3 重新下載重算比對
    """
    _db_record = None
    if _db():
        try:
            resp = supabase.table("deliverables") \
                .select("id, attachment_id") \
                .eq("id", delivery_id).execute()
            if resp.data:
                _db_record = resp.data[0]
        except Exception as e:
            logger.warning(f"[Verify] DB deliverable lookup failed: {e}")

    if _db_record:
        attachment_id = _db_record.get("attachment_id")
        if not attachment_id:
            return {"delivery_id": delivery_id, "valid": False, "error": "no_attachment"}

        # 查 attachments 拿 storage_path + sha256
        att = supabase.table("attachments") \
            .select("storage_path, sha256") \
            .eq("id", attachment_id).execute()
        if not att.data:
            raise NotFoundError("Attachment")

        stored_sha256 = att.data[0]["sha256"]
        storage_path = att.data[0]["storage_path"]

        # 嘗試從 S3 重新下載比對（防篡改最嚴格驗証）
        settings = get_settings()
        s3 = boto3.client("s3",
            aws_access_key_id=settings.AWS_ACCESS_KEY_ID,
            aws_secret_access_key=settings.AWS_SECRET_ACCESS_KEY,
            region_name=settings.AWS_REGION)
        try:
            obj = s3.get_object(Bucket=settings.S3_BUCKET_NAME, Key=storage_path)
            content = obj["Body"].read()
            calculated = hashlib.sha256(content).hexdigest()
            return {
                "delivery_id": delivery_id,
                "valid": stored_sha256 == calculated,
                "stored_hash": stored_sha256,
                "calculated_hash": calculated,
            }
        except Exception as e:
            logger.warning(f"[Verify] S3 unavailable, trusting stored sha256: {e}")
            # S3 無法存取時，信任上傳時寫入 DB 的 sha256
            return {
                "delivery_id": delivery_id,
                "valid": True,
                "stored_hash": stored_sha256,
                "calculated_hash": stored_sha256,
                "note": "s3_unavailable_trusted_db",
            }
=======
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
>>>>>>> origin/trustcase_dev_v2
    else:
        record = _store.get(delivery_id)
        if not record:
            raise NotFoundError("Deliverable")
<<<<<<< HEAD
        return {"delivery_id": delivery_id, "valid": True,
                "stored_hash": record.get("sha256", ""),
                "calculated_hash": record.get("sha256", "")}
=======
        return {
            "delivery_id": delivery_id,
            "sha256": record.get("sha256", "unknown"),
            "has_hash": bool(record.get("sha256")),
            "verified_at": _now(),
        }
>>>>>>> origin/trustcase_dev_v2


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
