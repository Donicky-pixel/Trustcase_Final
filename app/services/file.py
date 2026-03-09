# ============================================================
# TrustCase API - FileService (檔案上傳)
#
# 三層架構:
#   1. AWS S3 (檔案本體) + DB attachments 表 (metadata)
#   2. S3 失敗 → mock URL + DB metadata
#   3. 都沒有 → in-memory
#
# DB 表: attachments
# Storage: AWS S3
# ============================================================

import uuid
import hashlib
import logging
from datetime import datetime, timezone
from typing import Optional

import boto3
from botocore.exceptions import ClientError

from core.config import get_settings
from core.database import get_supabase_admin, is_connected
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


def _get_s3_client():
    s = get_settings()
    return boto3.client(
        "s3",
        aws_access_key_id=s.AWS_ACCESS_KEY_ID,
        aws_secret_access_key=s.AWS_SECRET_ACCESS_KEY,
        region_name=s.AWS_REGION,
    )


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

    有 AWS S3 → 上傳到 S3 + 記錄 metadata 到 attachments 表
    S3 失敗 → mock URL + 記錄 metadata 到 attachments 表
    DB 不通 → in-memory
    """
    # 驗證
    if len(file_content) > MAX_FILE_SIZE:
        raise ApiError(400, "validation_error", "file_too_large",
                       f"檔案超過 50MB 上限 (實際: {len(file_content) // 1024 // 1024}MB)")

    if mime_type not in ALLOWED_TYPES:
        raise ApiError(400, "validation_error", "invalid_file_type",
                       f"不支援的檔案類型: {mime_type}")

    sha256_hex = hashlib.sha256(file_content).hexdigest()
    settings = get_settings()
    bucket = settings.S3_BUCKET_NAME

    storage_path = f"{context}/{uuid.uuid4().hex[:8]}_{file_name}"
    file_url = None

    # ── 嘗試 AWS S3 上傳 ─────────────────────────────────────
    try:
        s3 = _get_s3_client()
        s3.put_object(
            Bucket=bucket,
            Key=storage_path,
            Body=file_content,
            ContentType=mime_type,
        )
        file_url = f"https://{bucket}.s3.{settings.AWS_REGION}.amazonaws.com/{storage_path}"
        logger.info(f"[File] ✅ Uploaded to S3: {storage_path}")
    except Exception as e:
        logger.warning(f"[File] ⚠️ S3 upload failed: {e}, using mock URL")
        file_url = f"https://storage.trustcase.io/{context}/{uuid.uuid4().hex[:8]}/{file_name}"

    # ── 寫入 attachments 表 or in-memory ─────────────────────
    if _db():
        row = {
            "attachable_type": context,
            "attachable_id": related_id,
            "uploaded_by": user_id,
            "filename": file_name,
            "original_filename": file_name,
            "file_size": len(file_content),
            "mime_type": mime_type,
            "storage_path": storage_path,
            "storage_provider": "s3",
            "sha256": sha256_hex,
            "is_public": False,
            "virus_scanned": False,
        }

        try:
            resp = get_supabase_admin().table("attachments").insert(row).execute()
            if resp.data:
                record = resp.data[0]
                file_id = record["id"]
                uploaded_at = record.get("created_at", _now())
                logger.info(f"[File] ✅ {file_id} metadata saved to attachments")
            else:
                raise Exception("No data returned from insert")
        except Exception as e:
            logger.warning(f"[File] ⚠️ DB insert failed: {e}, using in-memory")
            file_id = _gen_id()
            uploaded_at = _now()
            record = {"id": file_id, **row, "created_at": uploaded_at}
            _store[file_id] = {**record, "file_url": file_url}
    else:
        file_id = _gen_id()
        uploaded_at = _now()
        record = {
            "id": file_id,
            "attachable_type": context,
            "attachable_id": related_id,
            "uploaded_by": user_id,
            "filename": file_name,
            "original_filename": file_name,
            "file_size": len(file_content),
            "mime_type": mime_type,
            "storage_path": storage_path,
            "storage_provider": "s3",
            "sha256": sha256_hex,
            "created_at": uploaded_at,
        }
        _store[file_id] = {**record, "file_url": file_url}
        logger.info(f"[File] ✅ {file_id} saved in-memory")

    await audit.log_action("system", user_id, "file_uploaded", {
        "file_id": file_id,
        "file_name": file_name,
        "file_size": len(file_content),
        "sha256": sha256_hex,
        "context": context,
        "file_url": file_url,
    })

    return {
        "id": file_id,
        "file_url": file_url,
        "file_name": file_name,
        "file_size": len(file_content),
        "sha256": sha256_hex,
        "uploaded_at": uploaded_at,
    }


# ── 查詢 ─────────────────────────────────────────────────────

async def get_by_id(file_id: str) -> Optional[dict]:
    if _db():
        try:
            resp = get_supabase_admin().table("attachments").select("*").eq("id", file_id).execute()
            if resp.data:
                rec = resp.data[0]
                # 重組回統一格式
                return {
                    "id": rec["id"],
                    "file_url": f"https://{get_settings().S3_BUCKET_NAME}.s3.{get_settings().AWS_REGION}.amazonaws.com/{rec['storage_path']}",
                    "file_name": rec.get("original_filename", rec.get("filename")),
                    "file_size": rec.get("file_size"),
                    "sha256": rec.get("sha256"),
                    "uploaded_at": rec.get("created_at"),
                }
        except Exception:
            pass
    record = _store.get(file_id)
    if record:
        # Normalize keys to match upload() return schema
        return {
            "id": record["id"],
            "file_url": record.get("file_url"),
            "file_name": record.get("file_name", record.get("filename")),
            "file_size": record.get("file_size"),
            "sha256": record.get("sha256"),
            "uploaded_at": record.get("uploaded_at", record.get("created_at")),
        }
    return None


async def list_by_context(context: str, related_id: str) -> list[dict]:
    """查詢某個 context + related_id 下的所有檔案"""
    if _db():
        try:
            resp = get_supabase_admin().table("attachments") \
                .select("*") \
                .eq("attachable_type", context) \
                .eq("attachable_id", related_id) \
                .order("created_at", desc=True) \
                .execute()
            return resp.data or []
        except Exception:
            pass

    return [r for r in _store.values()
            if r.get("attachable_type") == context and r.get("attachable_id") == related_id]


# ── 刪除 ─────────────────────────────────────────────────────

async def delete(file_id: str, user_id: str) -> dict:
    """刪除檔案 (S3 + DB)"""
    record = await get_by_id(file_id)
    if not record:
        from core.errors import NotFoundError
        raise NotFoundError("File")

    # 刪 S3
    if record.get("storage_path"):
        try:
            s3 = _get_s3_client()
            s3.delete_object(Bucket=get_settings().S3_BUCKET_NAME, Key=record["storage_path"])
            logger.info(f"[File] Deleted from S3: {record['storage_path']}")
        except Exception as e:
            logger.warning(f"[File] S3 delete failed: {e}")

    # 刪 DB
    if _db():
        try:
            get_supabase_admin().table("attachments").delete().eq("id", file_id).execute()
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
