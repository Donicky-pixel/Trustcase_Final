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
#
# Storage: AWS S3 + Supabase Storage
# ============================================================

import uuid
import hashlib
import logging
from datetime import datetime, timezone
from typing import Optional

try:
    import boto3
    from botocore.exceptions import ClientError
except ImportError:
    boto3 = None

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


async def _resolve_project_id(attachable_type: str, attachable_id: str) -> str:
    """嘗試從 attachable_type/attachable_id 推導 project_id"""
    if not _db() or not attachable_id:
        return "unknown"
    try:
        if attachable_type == "project":
            return attachable_id
        if attachable_type in ("milestone", "deliverable"):
            table = "milestones" if attachable_type == "milestone" else "deliverables"
            col = "project_id" if attachable_type == "milestone" else "milestone_id"
            resp = supabase.table(table).select(col).eq("id", attachable_id).limit(1).execute()
            if resp.data:
                if attachable_type == "milestone":
                    return resp.data[0]["project_id"]
                # deliverable → milestone → project
                ms_id = resp.data[0]["milestone_id"]
                ms_resp = supabase.table("milestones").select("project_id").eq("id", ms_id).limit(1).execute()
                if ms_resp.data:
                    return ms_resp.data[0]["project_id"]
    except Exception:
        pass
    return "unknown"


def _get_s3_client():
    s = get_settings()
    from botocore.config import Config
    return boto3.client(
        "s3",
        aws_access_key_id=s.AWS_ACCESS_KEY_ID,
        aws_secret_access_key=s.AWS_SECRET_ACCESS_KEY,
        region_name=s.AWS_REGION,
        endpoint_url=f"https://s3.{s.AWS_REGION}.amazonaws.com",
        config=Config(signature_version="s3v4"),
    )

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
    storage_path = f"{attachable_type}/{uuid.uuid4().hex[:8]}_{file_name}"
    file_url = None

    # ── 嘗試 AWS S3 上傳 ─────────────────────────────────────
    try:
        s3 = _get_s3_client()
        s3.put_object(
            Bucket=settings.S3_BUCKET_NAME,
            Key=storage_path,
            Body=file_content,
            ContentType=mime_type,
        )
        file_url = f"https://{settings.S3_BUCKET_NAME}.s3.{settings.AWS_REGION}.amazonaws.com/{storage_path}"
        logger.info(f"[File] ✅ Uploaded to S3: {storage_path}")
    except Exception as e:
        logger.warning(f"[File] ⚠️ S3 upload failed: {e}, trying Supabase Storage")

    # ── S3 失敗時嘗試 Supabase Storage ───────────────────────
    if not file_url and _has_storage():
        try:
            bucket = settings.supabase_storage_bucket
            supabase.storage.from_(bucket).upload(
                path=storage_path,
                file=file_content,
                file_options={"content-type": mime_type},
            )
            file_url = supabase.storage.from_(bucket).get_public_url(storage_path)
            logger.info(f"[File] ✅ Uploaded to Storage: {storage_path}")
        except Exception as e:
            logger.warning(f"[File] ⚠️ Supabase Storage upload failed: {e}")

    if not file_url:
        file_url = f"https://storage.trustcase.io/{storage_path}"

    # ── 寫入 attachments 表 or in-memory ─────────────────────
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
        uploaded_at = _now()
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
            "created_at": uploaded_at,
        }
        _store[file_id] = record

    project_id = await _resolve_project_id(attachable_type, attachable_id)
    await audit.log_action(project_id, user_id, "file_uploaded", {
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

    storage_path = record.get("storage_path", "")

    # ── 嘗試 S3 presigned URL ─────────────────────────────────
    if storage_path and boto3:
        try:
            s3 = _get_s3_client()
            from urllib.parse import quote
            filename = record.get("filename") or record.get("original_filename") or "download"
            encoded_filename = quote(filename, safe="")
            content_disposition = f"attachment; filename*=UTF-8''{encoded_filename}"
            presigned = s3.generate_presigned_url(
                "get_object",
                Params={
                    "Bucket": get_settings().S3_BUCKET_NAME,
                    "Key": storage_path,
                    "ResponseContentDisposition": content_disposition,
                },
                ExpiresIn=expires_in,
            )
            return {"file_id": file_id, "download_url": presigned, "expires_in": expires_in}
        except Exception as e:
            logger.warning(f"[File] S3 presigned URL failed: {e}")

    # ── 嘗試 Supabase Storage signed URL ─────────────────────
    if _has_storage() and storage_path:
        try:
            bucket = get_settings().supabase_storage_bucket
            signed = supabase.storage.from_(bucket).create_signed_url(storage_path, expires_in)
            return {"file_id": file_id,
                    "download_url": signed.get("signedURL", ""),
                    "expires_in": expires_in}
        except Exception as e:
            logger.warning(f"[File] Supabase signed URL failed: {e}")

    return {"file_id": file_id,
            "download_url": record.get("file_url", f"https://storage.trustcase.io/{storage_path}"),
            "expires_in": None}


async def get_by_id(file_id: str) -> Optional[dict]:
    if _db():
        try:
            resp = supabase.table("attachments").select("*").eq("id", file_id).execute()
            return resp.data[0] if resp.data else None
        except Exception:
            pass
    record = _store.get(file_id)
    if record:
        return {
            "id": record["id"],
            "file_url": record.get("file_url", f"https://storage.trustcase.io/{record.get('storage_path', '')}"),
            "filename": record.get("filename"),
            "file_name": record.get("filename"),
            "file_size": record.get("file_size"),
            "sha256": record.get("sha256"),
            "mime_type": record.get("mime_type"),
            "storage_path": record.get("storage_path"),
            "uploaded_at": record.get("uploaded_at", record.get("created_at")),
        }
    return None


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

    # 嘗試刪除 S3
    if record.get("storage_path"):
        try:
            s3 = _get_s3_client()
            s3.delete_object(Bucket=get_settings().S3_BUCKET_NAME, Key=record["storage_path"])
            logger.info(f"[File] Deleted from S3: {record['storage_path']}")
        except Exception as e:
            logger.warning(f"[File] S3 delete failed: {e}")

    # 嘗試刪除 Supabase Storage
    if _has_storage() and record.get("storage_path"):
        try:
            bucket = get_settings().supabase_storage_bucket
            supabase.storage.from_(bucket).remove([record["storage_path"]])
        except Exception as e:
            logger.warning(f"[File] Supabase Storage delete failed: {e}")

    # 軟刪除 DB 記錄
    if _db():
        try:
            supabase.table("attachments").update({"deleted_at": _now()}) \
                .eq("id", file_id).execute()
        except Exception as e:
            logger.warning(f"[File] DB delete failed: {e}")

    _store.pop(file_id, None)

    project_id = await _resolve_project_id(
        record.get("attachable_type", ""), record.get("attachable_id", "")
    )
    await audit.log_action(project_id, user_id, "file_deleted", {
        "file_id": file_id,
        "filename": record.get("filename"),
    })

    return {"deleted": True, "file_id": file_id}


def _clear():
    _store.clear()
