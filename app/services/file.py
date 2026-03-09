# ============================================================
# TrustCase API - FileService (檔案上傳)
# 對應 EVA DB: attachments
#
# attachments:
#   id(uuid), attachable_type(NOT NULL), attachable_id(uuid NOT NULL),
#   uploaded_by(uuid NOT NULL), filename, original_filename,
#   file_size(bigint), mime_type(NOT NULL), storage_path(NOT NULL),
#   storage_provider, metadata(jsonb), is_public, virus_scanned,
#   sha256(hex64), created_at, deleted_at
# ============================================================

import uuid
import hashlib
import logging
from datetime import datetime, timezone
from typing import Optional

from core.config import get_settings
from core.database import supabase, is_connected
from core.errors import ApiError, NotFoundError
from services import audit

logger = logging.getLogger(__name__)

_store: dict[str, dict] = {}

ALLOWED_TYPES = {
    "application/zip", "application/pdf",
    "image/png", "image/jpeg", "image/gif",
    "video/mp4",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/octet-stream",
}
MAX_FILE_SIZE = 50 * 1024 * 1024


def _gen_id() -> str:
    return f"file_{uuid.uuid4().hex[:12]}"

def _now() -> str:
    return datetime.now(timezone.utc).isoformat()

def _db() -> bool:
    return is_connected()

def _has_storage() -> bool:
    if not _db():
        return False
    try:
        return supabase.storage is not None
    except Exception:
        return False


async def upload(
    user_id: str,
    file_content: bytes,
    file_name: str,
    mime_type: str,
    attachable_type: str = "general",
    attachable_id: str = "",
) -> dict:
    if len(file_content) > MAX_FILE_SIZE:
        raise ApiError(400, "validation_error", "file_too_large",
                       f"檔案超過 50MB 上限")

    if mime_type not in ALLOWED_TYPES:
        raise ApiError(400, "validation_error", "invalid_file_type",
                       f"不支援的檔案類型: {mime_type}")

    # SHA-256: 64-char hex (no prefix, EVA schema constraint)
    sha256_hash = hashlib.sha256(file_content).hexdigest()

    settings = get_settings()
    bucket = settings.supabase_storage_bucket
    storage_path = f"{attachable_type}/{uuid.uuid4().hex[:8]}_{file_name}"
    file_url = None

    # Try Supabase Storage upload
    if _has_storage():
        try:
            supabase.storage.from_(bucket).upload(
                path=storage_path,
                file=file_content,
                file_options={"content-type": mime_type},
            )
            file_url = supabase.storage.from_(bucket).get_public_url(storage_path)
            logger.info(f"[File] ✅ Uploaded to Storage: {storage_path}")
        except Exception as e:
            logger.warning(f"[File] ⚠️ Storage upload failed: {e}")

    if not file_url:
        file_url = f"https://storage.trustcase.io/{storage_path}"

    # Write to attachments table
    if _db():
        row = {
            "attachable_type": attachable_type,
            "attachable_id": attachable_id or str(uuid.uuid4()),
            "uploaded_by": user_id,
            "filename": file_name,
            "original_filename": file_name,
            "file_size": len(file_content),
            "mime_type": mime_type,
            "storage_path": storage_path,
            "storage_provider": "s3",
            "sha256": sha256_hash,
            "virus_scanned": False,
            "is_public": False,
        }

        try:
            resp = supabase.table("attachments").insert(row).execute()
            if resp.data:
                record = resp.data[0]
                file_id = record["id"]
                logger.info(f"[File] ✅ {file_id} saved to attachments table")
            else:
                raise Exception("No data returned")
        except Exception as e:
            logger.warning(f"[File] ⚠️ DB insert failed: {e}, using in-memory")
            file_id = _gen_id()
            record = {"id": file_id, **row, "created_at": _now()}
            _store[file_id] = record
    else:
        file_id = _gen_id()
        record = {
            "id": file_id,
            "uploaded_by": user_id,
            "filename": file_name,
            "original_filename": file_name,
            "file_size": len(file_content),
            "mime_type": mime_type,
            "storage_path": storage_path,
            "sha256": sha256_hash,
            "attachable_type": attachable_type,
            "attachable_id": attachable_id,
            "created_at": _now(),
        }
        _store[file_id] = record

    await audit.log_action("system", user_id, "file_uploaded", {
        "file_id": file_id,
        "filename": file_name,
        "file_size": len(file_content),
        "sha256": sha256_hash,
        "attachable_type": attachable_type,
    })

    return {
        "id": file_id,
        "file_url": file_url,
        "filename": file_name,
        "file_size": len(file_content),
        "sha256": sha256_hash,
        "uploaded_at": record.get("created_at", _now()),
    }


async def get_download_url(file_id: str, expires_in: int = 3600) -> dict:
    record = await get_by_id(file_id)
    if not record:
        raise NotFoundError("File")

    if _has_storage() and record.get("storage_path"):
        try:
            bucket = get_settings().supabase_storage_bucket
            signed = supabase.storage.from_(bucket).create_signed_url(
                record["storage_path"], expires_in)
            return {"file_id": file_id,
                    "download_url": signed.get("signedURL", ""),
                    "expires_in": expires_in}
        except Exception as e:
            logger.warning(f"[File] Signed URL failed: {e}")

    return {"file_id": file_id,
            "download_url": f"https://storage.trustcase.io/{record.get('storage_path', '')}",
            "expires_in": None}


async def get_by_id(file_id: str) -> Optional[dict]:
    if _db():
        try:
            resp = supabase.table("attachments").select("*").eq("id", file_id).execute()
            return resp.data[0] if resp.data else None
        except Exception:
            pass
    return _store.get(file_id)


async def list_by_context(attachable_type: str, attachable_id: str) -> list[dict]:
    if _db():
        try:
            resp = supabase.table("attachments").select("*") \
                .eq("attachable_type", attachable_type) \
                .eq("attachable_id", attachable_id) \
                .order("created_at", desc=True).execute()
            return resp.data or []
        except Exception:
            pass
    return [r for r in _store.values()
            if r.get("attachable_type") == attachable_type
            and r.get("attachable_id") == attachable_id]


async def delete(file_id: str, user_id: str) -> dict:
    record = await get_by_id(file_id)
    if not record:
        raise NotFoundError("File")

    if _has_storage() and record.get("storage_path"):
        try:
            bucket = get_settings().supabase_storage_bucket
            supabase.storage.from_(bucket).remove([record["storage_path"]])
        except Exception as e:
            logger.warning(f"[File] Storage delete failed: {e}")

    if _db():
        try:
            # soft delete via deleted_at
            supabase.table("attachments").update({"deleted_at": _now()}) \
                .eq("id", file_id).execute()
        except Exception as e:
            logger.warning(f"[File] DB delete failed: {e}")

    _store.pop(file_id, None)

    await audit.log_action("system", user_id, "file_deleted", {
        "file_id": file_id,
        "filename": record.get("filename"),
    })

    return {"deleted": True, "file_id": file_id}


def _clear():
    _store.clear()
