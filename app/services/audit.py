# ============================================================
# TrustCase API - AuditService
# 對應: TrustCase_Module_Specification.md §模組 2
# 對應 BDD: epic_audit.feature
#
# 核心: 不可篡改的審計日誌
#   每筆 log 自動計算 hash = SHA-256(sorted JSON)
#   驗證時重算 hash 比對即可偵測篡改
#
# DB 表: audit_logs
#   DB 欄位: id(bigint), project_id, actor_user_id, action,
#            details(jsonb), ip_address, user_agent,
#            prev_hash, curr_hash, created_at
#
# 雙模式: 有 Supabase → DB  |  沒有 → in-memory
# ============================================================

import hashlib
import json
import uuid
import logging
from datetime import datetime, timezone
from typing import Optional, Any

from core.database import get_supabase_admin, is_connected

logger = logging.getLogger(__name__)


# ── In-memory fallback ───────────────────────────────────────

_audit_logs: list[dict] = []


# ── Helpers ──────────────────────────────────────────────────

def _gen_id() -> str:
    return f"log_{uuid.uuid4().hex[:16]}"


def _now() -> str:
    return datetime.now(timezone.utc).isoformat()


def _db() -> bool:
    return is_connected()


def _compute_hash(payload: dict) -> str:
    payload_str = json.dumps(payload, sort_keys=True, ensure_ascii=False)
    return f"sha256:{hashlib.sha256(payload_str.encode()).hexdigest()}"


def _db_row_to_log(row: dict) -> dict:
    """將 DB 欄位名稱轉換為 code 內部使用的名稱"""
    return {
        "id": str(row.get("id", "")),
        "project_id": row.get("project_id"),
        "user_id": row.get("actor_user_id"),
        "action": row.get("action"),
        "payload": row.get("details", {}),
        "payload_hash": row.get("curr_hash", ""),
        "ip_address": row.get("ip_address", "0.0.0.0"),
        "user_agent": row.get("user_agent"),
        "created_at": row.get("created_at"),
    }


# ── 寫入 ─────────────────────────────────────────────────────

async def log_action(
    project_id: str,
    user_id: str,
    action: str,
    payload: dict[str, Any],
    ip_address: str = "0.0.0.0",
    user_agent: Optional[str] = None,
) -> dict:
    """
    記錄審計事件 — 不可篡改

    前置: project_id, user_id, action 有效; payload 非空
    後置: log 寫入; curr_hash = SHA-256(sorted JSON)
    """
    payload_hash = _compute_hash(payload)

    if _db():
        # 對齊 DB 實際欄位名稱
        row = {
            "project_id": project_id if project_id != "system" else None,
            "actor_user_id": user_id if user_id != "system" else None,
            "action": action,
            "details": payload,
            "curr_hash": payload_hash,
            "ip_address": ip_address,
            "user_agent": user_agent,
        }

        try:
            resp = get_supabase_admin().table("audit_logs").insert(row).execute()
            if resp.data:
                logger.debug(f"[Audit] ✅ {action} → DB ({resp.data[0]['id']})")
                return _db_row_to_log(resp.data[0])
        except Exception as e:
            logger.error(f"[Audit] ⚠️ DB write failed for {action}: {e}")
            # fallthrough to in-memory

    log = {
        "id": _gen_id(),
        "project_id": project_id,
        "user_id": user_id,
        "action": action,
        "payload": payload,
        "payload_hash": payload_hash,
        "ip_address": ip_address,
        "user_agent": user_agent,
        "created_at": _now(),
    }

    _audit_logs.append(log)
    logger.debug(f"[Audit] ✅ {action} → in-memory ({log['id']})")
    return log


# ── 查詢 ─────────────────────────────────────────────────────

async def get_by_project(
    project_id: str,
    action: Optional[str] = None,
    limit: int = 20,
    cursor: Optional[str] = None,
) -> dict:
    """查詢專案的審計日誌"""
    if _db():
        query = get_supabase_admin().table("audit_logs") \
            .select("*") \
            .eq("project_id", project_id) \
            .order("created_at", desc=True)

        if action:
            query = query.eq("action", action)

        if cursor:
            query = query.lt("created_at", cursor)

        query = query.limit(limit + 1)
        resp = query.execute()
        raw_items = resp.data or []

        # 轉換 DB 欄位名稱
        items = [_db_row_to_log(r) for r in raw_items]

        has_more = len(items) > limit
        if has_more:
            items = items[:limit]

        return {
            "data": items,
            "has_more": has_more,
            "next_cursor": items[-1]["created_at"] if has_more and items else None,
        }
    else:
        filtered = [l for l in _audit_logs if l["project_id"] == project_id]
        if action:
            filtered = [l for l in filtered if l["action"] == action]

        filtered.sort(key=lambda x: x["created_at"], reverse=True)

        start_idx = 0
        if cursor:
            for i, l in enumerate(filtered):
                if l["id"] == cursor:
                    start_idx = i + 1
                    break

        page = filtered[start_idx: start_idx + limit + 1]
        has_more = len(page) > limit
        if has_more:
            page.pop()

        return {
            "data": page,
            "has_more": has_more,
            "next_cursor": page[-1]["id"] if has_more and page else None,
        }


# ── 完整性驗證 ───────────────────────────────────────────────

async def verify_integrity(log_id: str) -> dict:
    """
    驗證單筆 audit log 的完整性

    重算 payload 的 SHA-256 hash，與存的 hash 比對
    如果不一致代表 payload 被篡改
    """
    if _db():
        resp = get_supabase_admin().table("audit_logs") \
            .select("*") \
            .eq("id", log_id) \
            .execute()
        if not resp.data:
            from core.errors import NotFoundError
            raise NotFoundError("Audit log")
        log = _db_row_to_log(resp.data[0])
    else:
        log = next((l for l in _audit_logs if l["id"] == log_id), None)
        if not log:
            from core.errors import NotFoundError
            raise NotFoundError("Audit log")

    stored_hash = log.get("payload_hash") or log.get("curr_hash", "")
    calculated_hash = _compute_hash(log.get("payload") or log.get("details", {}))

    return {
        "log_id": log_id,
        "valid": stored_hash == calculated_hash,
        "stored_hash": stored_hash,
        "calculated_hash": calculated_hash,
    }


# ── Test helpers ─────────────────────────────────────────────

def _get_all() -> list[dict]:
    return list(_audit_logs)


def _clear():
    _audit_logs.clear()
