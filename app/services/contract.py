# ============================================================
# TrustCase API - ContractService
# 對應: TrustCase_Module_Specification.md §模組 4
# 對應 BDD: epic_audit.feature
#
# 核心流程:
#   業主建立合約 (draft)
#   → 雙方簽署 (pending → active)
#   → 合約生效才能入金
#
# DB 表: contracts
# 雙模式: 有 Supabase → DB  |  沒有 → in-memory
# ============================================================

import uuid
import hashlib
import json
import logging
from datetime import datetime, timezone
from typing import Optional

from core.database import supabase, is_connected
from core.errors import (
    NotFoundError, ForbiddenError, StateConflictError,
    ValidationError,
)
from services import audit

logger = logging.getLogger(__name__)


# ── In-memory fallback ───────────────────────────────────────

_contracts: dict[str, dict] = {}
_projects: dict[str, dict] = {}


# ── Helpers ──────────────────────────────────────────────────

def _gen_id(prefix: str) -> str:
    return f"{prefix}_{uuid.uuid4().hex[:16]}"


def _now() -> str:
    return datetime.now(timezone.utc).isoformat()


def _db() -> bool:
    return is_connected()


async def _get_project(project_id: str) -> dict:
    if _db():
        resp = supabase.table("projects").select("*").eq("id", project_id).execute()
        if not resp.data:
            raise NotFoundError("Project")
        return resp.data[0]
    else:
        proj = _projects.get(project_id)
        if not proj:
            raise NotFoundError("Project")
        return proj


# ── 生成合約 ─────────────────────────────────────────────────

async def generate(project_id: str, user_id: str, terms: Optional[dict] = None) -> dict:
    """
    建立合約草稿

    前置: userId == client, 不能有 active contract
    後置: contract status = draft, content_hash 計算完成
    """
    project = await _get_project(project_id)
    if project.get("client_id") != user_id:
        raise ForbiddenError("Only the project client can generate a contract")

    # 檢查是否已有 active contract
    if _db():
        existing = supabase.table("contracts") \
            .select("id") \
            .eq("project_id", project_id) \
            .eq("status", "active") \
            .execute()
        if existing.data:
            raise StateConflictError("An active contract already exists for this project")
    else:
        existing = next(
            (c for c in _contracts.values()
             if c["project_id"] == project_id and c["status"] == "active"),
            None,
        )
        if existing:
            raise StateConflictError("An active contract already exists for this project")

    contract_terms = terms or {
        "scope": "As defined in the project specification",
        "payment_terms": "Milestone-based, escrow auth/capture",
        "ip_assignment": "buyout",
        "dispute_resolution": "Platform mediation",
    }

    terms_str = json.dumps(contract_terms, sort_keys=True, ensure_ascii=False)
    content_hash = f"sha256:{hashlib.sha256(terms_str.encode()).hexdigest()}"

    if _db():
        row = {
            "project_id": project_id,
            "status": "draft",
            "terms": contract_terms,
            "content_hash": content_hash,
        }
        resp = supabase.table("contracts").insert(row).execute()
        if not resp.data:
            raise StateConflictError("Failed to create contract")
        contract = resp.data[0]
        logger.info(f"[Contract] ✅ Created {contract['id']} in DB")
    else:
        contract = {
            "id": _gen_id("cont"),
            "project_id": project_id,
            "status": "draft",
            "terms": contract_terms,
            "content_hash": content_hash,
            "client_signed_at": None,
            "client_ip": None,
            "freelancer_signed_at": None,
            "freelancer_ip": None,
            "created_at": _now(),
            "updated_at": _now(),
        }
        _contracts[contract["id"]] = contract
        logger.info(f"[Contract] ✅ Created {contract['id']} in-memory")

    await audit.log_action(project_id, user_id, "contract_generated", {
        "contract_id": contract["id"],
        "content_hash": content_hash,
    })

    return contract


# ── 簽署合約 ─────────────────────────────────────────────────

async def sign(contract_id: str, user_id: str, agreed_to_terms: bool, ip_address: str = "0.0.0.0") -> dict:
    """
    簽署合約

    前置: agreed_to_terms == True, status in (draft, pending)
    後置: 單方簽 → pending, 雙方簽 → active
    """
    if not agreed_to_terms:
        raise ValidationError("Must agree to terms to sign", "agreed_to_terms")

    if _db():
        resp = supabase.table("contracts").select("*").eq("id", contract_id).execute()
        if not resp.data:
            raise NotFoundError("Contract")
        contract = resp.data[0]
    else:
        contract = _contracts.get(contract_id)
        if not contract:
            raise NotFoundError("Contract")

    if contract["status"] not in ("draft", "pending"):
        raise StateConflictError(f"Cannot sign contract in '{contract['status']}' status")

    project = await _get_project(contract["project_id"])

    is_client = project.get("client_id") == user_id
    is_freelancer = project.get("freelancer_id") == user_id
    if not is_client and not is_freelancer:
        raise ForbiddenError("Only project participants can sign the contract")

    # 判斷角色 + 檢查重複簽署
    if is_client:
        if contract.get("client_signed_at"):
            raise StateConflictError("Client has already signed this contract")
        sign_field = "client_signed_at"
        ip_field = "client_ip"
        role = "client"
    else:
        if contract.get("freelancer_signed_at"):
            raise StateConflictError("Freelancer has already signed this contract")
        sign_field = "freelancer_signed_at"
        ip_field = "freelancer_ip"
        role = "freelancer"

    now = _now()

    if _db():
        update_data = {
            sign_field: now,
            ip_field: ip_address,
        }

        # 判斷新狀態
        other_signed = contract.get(
            "freelancer_signed_at" if is_client else "client_signed_at"
        )
        new_status = "active" if other_signed else "pending"
        update_data["status"] = new_status

        resp = supabase.table("contracts") \
            .update(update_data) \
            .eq("id", contract_id) \
            .execute()

        if resp.data:
            contract = resp.data[0]
        else:
            contract["status"] = new_status

        logger.info(f"[Contract] ✅ Signed by {role}: {contract_id} → {new_status}")
    else:
        contract[sign_field] = now
        contract[ip_field] = ip_address

        both_signed = (
            (contract.get("client_signed_at") or (is_client and now)) and
            (contract.get("freelancer_signed_at") or (is_freelancer and now))
        )
        contract["status"] = "active" if both_signed else "pending"
        contract["updated_at"] = now

    await audit.log_action(contract["project_id"], user_id, "contract_signed", {
        "contract_id": contract_id,
        "role": role,
        "ip_address": ip_address,
        "status": contract["status"],
    })

    return contract


# ── 查詢 ─────────────────────────────────────────────────────

async def get_by_id(contract_id: str, user_id: Optional[str] = None) -> Optional[dict]:
    if _db():
        resp = supabase.table("contracts").select("*").eq("id", contract_id).execute()
        if not resp.data:
            return None
        contract = resp.data[0]
    else:
        contract = _contracts.get(contract_id)
        if not contract:
            return None

    # 權限檢查
    if user_id:
        project = await _get_project(contract["project_id"])
        if (project.get("client_id") != user_id and
                project.get("freelancer_id") != user_id):
            raise ForbiddenError("Only project participants can view this contract")

    return contract


async def get_by_project(project_id: str) -> Optional[dict]:
    if _db():
        resp = supabase.table("contracts") \
            .select("*") \
            .eq("project_id", project_id) \
            .order("created_at", desc=True) \
            .limit(1) \
            .execute()
        return resp.data[0] if resp.data else None
    return next((c for c in _contracts.values() if c["project_id"] == project_id), None)


async def list_by_user(
    user_id: str,
    status: Optional[str] = None,
    limit: int = 20,
    cursor: Optional[str] = None,
) -> dict:
    """查詢用戶相關的合約"""
    if _db():
        # 先找用戶參與的 project ids
        proj_client = supabase.table("projects") \
            .select("id") \
            .eq("client_id", user_id) \
            .execute()
        proj_freelancer = supabase.table("projects") \
            .select("id") \
            .eq("freelancer_id", user_id) \
            .execute()

        project_ids = [p["id"] for p in (proj_client.data or [])]
        project_ids += [p["id"] for p in (proj_freelancer.data or [])]

        if not project_ids:
            return {"data": [], "has_more": False, "next_cursor": None}

        query = supabase.table("contracts") \
            .select("*") \
            .in_("project_id", project_ids) \
            .order("created_at", desc=True)

        if status:
            query = query.eq("status", status)
        if cursor:
            query = query.lt("created_at", cursor)

        query = query.limit(limit + 1)
        resp = query.execute()
        items = resp.data or []

        has_more = len(items) > limit
        if has_more:
            items = items[:limit]

        return {
            "data": items,
            "has_more": has_more,
            "next_cursor": items[-1]["created_at"] if has_more and items else None,
        }
    else:
        user_project_ids = [
            p["id"] for p in _projects.values()
            if p.get("client_id") == user_id or p.get("freelancer_id") == user_id
        ]
        items = [c for c in _contracts.values() if c["project_id"] in user_project_ids]
        if status:
            items = [c for c in items if c["status"] == status]

        items.sort(key=lambda x: x["created_at"], reverse=True)

        start_idx = 0
        if cursor:
            for i, c in enumerate(items):
                if c["id"] == cursor:
                    start_idx = i + 1
                    break

        page = items[start_idx: start_idx + limit + 1]
        has_more = len(page) > limit
        if has_more:
            page.pop()

        return {
            "data": page,
            "has_more": has_more,
            "next_cursor": page[-1]["id"] if has_more and page else None,
        }


# ── Test helpers ─────────────────────────────────────────────

def _seed_project(proj: dict):
    _projects[proj["id"]] = proj

def _clear():
    _contracts.clear()
    _projects.clear()
