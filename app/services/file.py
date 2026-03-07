# ============================================================
# TrustCase API - FileService (檔案上傳)
#
# 三層架構:
#   1. Supabase Storage (檔案本體) + DB files 表 (metadata)
#   2. 沒 Storage 但有 DB → mock URL + DB metadata
#   3. 都沒有 → in-memory
#
# DB 表: files
# Storage: Supabase Storage bucket "deliverables"
# ============================================================

import uuid
import hashlib
import logging
from datetime import datetime, timezone
from typing import Optional

from core.config import get_settings
from core.database import supabase, is_connected
from core.errors import ApiError
from services import audit

logger = logging.getLogger(__name__)


# ── In-memory fallback ───────────────────────────────────────

_store: dict[str, dict] = {}


# ── Constants ────────────────────────────────────────────────

ALLOWED_TYPES = {
    "application/zip", "application/pdf",
    "image/png", "image/jpeg", "image/gif",
    "video/mp4",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/octet-stream",
}
MAX_FILE_SIZE = 50 * 1024 * 1024  # 50MB


# ── Helpers ──────────────────────────────────────────────────

def _gen_id() -> str:
    return f"file_{uuid.uuid4().hex[:12]}"


def _now() -> str:
    return datetime.now(timezone.utc).isoformat()


def _db() -> bool:
    return is_connected()


def _has_storage() -> bool:
    """Supabase Storage 是否可用"""
    if not _db():
        return False
    try:
        return supabase.storage is not None
    except Exception:
        return False


# ── 上傳 ─────────────────────────────────────────────────────

async def upload(
    user_id: str,
    file_content: bytes,
    file_name: str,
    mime_type: str,
    context: str = "general",
    related_id: str = "",
) -> dict:
    """
    上傳檔案

    有 Supabase Storage → 上傳到 bucket + 記錄 metadata 到 DB
    有 DB 沒 Storage → mock URL + 記錄 metadata 到 DB
    都沒有 → in-memory
    """
    # 驗證
    if len(file_content) > MAX_FILE_SIZE:
        raise ApiError(400, "validation_error", "file_too_large",
                       f"檔案超過 50MB 上限 (實際: {len(file_content) // 1024 // 1024}MB)")

    if mime_type not in ALLOWED_TYPES:
        raise ApiError(400, "validation_error", "invalid_file_type",
                       f"不支援的檔案類型: {mime_type}")

    content_hash = f"sha256:{hashlib.sha256(file_content).hexdigest()}"
    settings = get_settings()
    bucket = settings.supabase_storage_bucket

    file_url = None
    storage_path = None

    # ── 嘗試 Supabase Storage 上傳 ──────────────────────────
    if _has_storage():
        storage_path = f"{context}/{uuid.uuid4().hex[:8]}_{file_name}"
        try:
            supabase.storage.from_(bucket).upload(
                path=storage_path,
                file=file_content,
                file_options={"content-type": mime_type},
            )
            file_url = supabase.storage.from_(bucket).get_public_url(storage_path)
            logger.info(f"[File] ✅ Uploaded to Supabase Storage: {storage_path}")
        except Exception as e:
            logger.warning(f"[File] ⚠️ Storage upload failed: {e}, using mock URL")
            storage_path = None
            file_url = None

    # fallback mock URL
    if not file_url:
        file_url = f"https://storage.trustcase.io/{context}/{uuid.uuid4().hex[:8]}/{file_name}"

    # ── 寫入 DB or in-memory ────────────────────────────────
    if _db():
        row = {
            "uploader_id": user_id,
            "file_name": file_name,
            "file_size": len(file_content),
            "mime_type": mime_type,
            "file_url": file_url,
            "storage_path": storage_path,
            "content_hash": content_hash,
            "context": context,
            "related_id": related_id or None,
        }

        try:
            resp = supabase.table("files").insert(row).execute()
            if resp.data:
                record = resp.data[0]
                file_id = record["id"]
                logger.info(f"[File] ✅ {file_id} metadata saved to DB")
            else:
                raise Exception("No data returned from insert")
        except Exception as e:
            logger.warning(f"[File] ⚠️ DB insert failed: {e}, using in-memory")
            file_id = _gen_id()
            record = {"id": file_id, **row, "uploaded_at": _now()}
            _store[file_id] = record
    else:
        file_id = _gen_id()
        record = {
            "id": file_id,
            "uploader_id": user_id,
            "file_name": file_name,
            "file_size": len(file_content),
            "mime_type": mime_type,
            "file_url": file_url,
            "storage_path": storage_path,
            "content_hash": content_hash,
            "context": context,
            "related_id": related_id,
            "uploaded_at": _now(),
        }
        _store[file_id] = record
        logger.info(f"[File] ✅ {file_id} saved in-memory")

    await audit.log_action("system", user_id, "file_uploaded", {
        "file_id": file_id,
        "file_name": file_name,
        "file_size": len(file_content),
        "content_hash": content_hash,
        "context": context,
        "has_storage": storage_path is not None,
    })

    return {
        "id": file_id,
        "file_url": file_url,
        "file_name": file_name,
        "file_size": len(file_content),
        "content_hash": content_hash,
        "uploaded_at": record.get("uploaded_at", _now()),
    }


# ── 下載 URL ────────────────────────────────────────────────

async def get_download_url(file_id: str, expires_in: int = 3600) -> dict:
    """
    取得簽名下載 URL (有時效)

    有 Storage → signed URL
    沒有 → 回傳 public URL
    """
    record = await get_by_id(file_id)
    if not record:
        from core.errors import NotFoundError
        raise NotFoundError("File")

    if _has_storage() and record.get("storage_path"):
        try:
            bucket = get_settings().supabase_storage_bucket
            signed = supabase.storage.from_(bucket).create_signed_url(
                record["storage_path"], expires_in
            )
            return {
                "file_id": file_id,
                "download_url": signed.get("signedURL", record.get("file_url")),
                "expires_in": expires_in,
            }
        except Exception as e:
            logger.warning(f"[File] Signed URL failed: {e}")

    return {
        "file_id": file_id,
        "download_url": record.get("file_url", ""),
        "expires_in": None,
    }


# ── 查詢 ─────────────────────────────────────────────────────

async def get_by_id(file_id: str) -> Optional[dict]:
    if _db():
        try:
            resp = supabase.table("files").select("*").eq("id", file_id).execute()
            return resp.data[0] if resp.data else None
        except Exception:
            pass
    return _store.get(file_id)


async def list_by_context(context: str, related_id: str) -> list[dict]:
    """查詢某個 context + related_id 下的所有檔案"""
    if _db():
        try:
            resp = supabase.table("files") \
                .select("*") \
                .eq("context", context) \
                .eq("related_id", related_id) \
                .order("uploaded_at", desc=True) \
                .execute()
            return resp.data or []
        except Exception:
            pass

    return [r for r in _store.values()
            if r["context"] == context and r.get("related_id") == related_id]


# ── 刪除 ─────────────────────────────────────────────────────

async def delete(file_id: str, user_id: str) -> dict:
    """刪除檔案 (Storage + DB)"""
    record = await get_by_id(file_id)
    if not record:
        from core.errors import NotFoundError
        raise NotFoundError("File")

    # 刪 Storage
    if _has_storage() and record.get("storage_path"):
        try:
            bucket = get_settings().supabase_storage_bucket
            supabase.storage.from_(bucket).remove([record["storage_path"]])
            logger.info(f"[File] Deleted from storage: {record['storage_path']}")
        except Exception as e:
            logger.warning(f"[File] Storage delete failed: {e}")

    # 刪 DB
    if _db():
        try:
            supabase.table("files").delete().eq("id", file_id).execute()
        except Exception as e:
            logger.warning(f"[File] DB delete failed: {e}")

    # 刪 in-memory
    _store.pop(file_id, None)

    await audit.log_action("system", user_id, "file_deleted", {
        "file_id": file_id,
        "file_name": record.get("file_name"),
    })

    return {"deleted": True, "file_id": file_id}


# ── Test utilities ───────────────────────────────────────────

def _clear():
    _store.clear()
