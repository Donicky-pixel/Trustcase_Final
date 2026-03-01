# ============================================================
# TrustCase API - AuditService
# 對應: TrustCase_Module_Specification.md §模組 2
# Phase 0: In-memory  |  Phase 1: Prisma/SQLAlchemy
# ============================================================

import hashlib
import json
import uuid
from datetime import datetime, timezone
from typing import Optional, Any


# Phase 0: In-memory store
_audit_logs: list[dict] = []


def _gen_id() -> str:
    return f"log_{uuid.uuid4().hex[:16]}"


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

    前置: projectId, userId, action 有效; payload 非空
    後置: log 寫入; payload_hash = SHA-256(sorted JSON)
    """
    payload_str = json.dumps(payload, sort_keys=True, ensure_ascii=False)
    payload_hash = f"sha256:{hashlib.sha256(payload_str.encode()).hexdigest()}"

    log = {
        "id": _gen_id(),
        "project_id": project_id,
        "user_id": user_id,
        "action": action,
        "payload": payload,
        "payload_hash": payload_hash,
        "ip_address": ip_address,
        "user_agent": user_agent,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }

    _audit_logs.append(log)
    return log


async def get_by_project(
    project_id: str,
    action: Optional[str] = None,
    limit: int = 20,
    cursor: Optional[str] = None,
) -> dict:
    """查詢專案的審計日誌"""
    filtered = [l for l in _audit_logs if l["project_id"] == project_id]
    if action:
        filtered = [l for l in filtered if l["action"] == action]

    # 最新的在前
    filtered.sort(key=lambda x: x["created_at"], reverse=True)

    start_idx = 0
    if cursor:
        for i, l in enumerate(filtered):
            if l["id"] == cursor:
                start_idx = i + 1
                break

    page = filtered[start_idx : start_idx + limit + 1]
    has_more = len(page) > limit
    if has_more:
        page.pop()

    return {
        "data": page,
        "has_more": has_more,
        "next_cursor": page[-1]["id"] if has_more and page else None,
    }


# Test helpers
def _get_all() -> list[dict]:
    return list(_audit_logs)


def _clear():
    _audit_logs.clear()
