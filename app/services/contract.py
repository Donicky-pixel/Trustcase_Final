# ============================================================
# TrustCase API - ContractService
# 對應 EVA DB: contracts + contract_signatures
#
# contracts:
#   id(uuid), project_id, title, content_md, version, status(enum),
#   final_doc_url, final_doc_hash, signed_at, expires_at, created_at, updated_at
#
# contract_signatures:
#   id(uuid), contract_id, user_id, signature_method, signature_ip(inet),
#   signature_hash, signature_data(jsonb), signed_at, doc_hash
#
# contract_status_enum: draft, pending_signature, active, completed, void
# ============================================================

import uuid
import hashlib
import json
import logging
from datetime import datetime, timezone
from typing import Optional

from core.database import supabase, is_connected
from core.errors import (
    NotFoundError, ForbiddenError, StateConflictError, ValidationError,
)
from services import audit

logger = logging.getLogger(__name__)

_contracts: dict[str, dict] = {}
_signatures: dict[str, list[dict]] = {}
_projects: dict[str, dict] = {}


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
    proj = _projects.get(project_id)
    if not proj:
        raise NotFoundError("Project")
    return proj


async def generate(project_id: str, user_id: str, terms: Optional[dict] = None) -> dict:
    project = await _get_project(project_id)
    if project.get("client_id") != user_id:
        raise ForbiddenError("Only the project client can generate a contract")

    if _db():
        existing = supabase.table("contracts").select("id") \
            .eq("project_id", project_id).eq("status", "active").execute()
        if existing.data:
            raise StateConflictError("An active contract already exists for this project")
<<<<<<< HEAD
    else:
        for c in _contracts.values():
            if c["project_id"] == project_id and c["status"] == "active":
                raise StateConflictError("An active contract already exists for this project")
=======
>>>>>>> origin/trustcase_dev_v2

    contract_terms = terms or {
        "scope": "As defined in the project specification",
        "payment_terms": "Milestone-based, escrow auth/capture",
        "ip_assignment": "buyout",
        "dispute_resolution": "Platform mediation",
    }

    content_md = json.dumps(contract_terms, sort_keys=True, ensure_ascii=False, indent=2)

    if _db():
<<<<<<< HEAD
        content_hash = f"sha256:{hashlib.sha256(content_md.encode()).hexdigest()}"
=======
        # final_doc_hash is auto-computed by trigger trg_contracts_auto_hash
>>>>>>> origin/trustcase_dev_v2
        row = {
            "project_id": project_id,
            "title": f"TrustCase 專案合約 - {project.get('title', project_id)}",
            "content_md": content_md,
<<<<<<< HEAD
            "final_doc_hash": content_hash,
=======
>>>>>>> origin/trustcase_dev_v2
            "version": 1,
            "status": "draft",
        }
        resp = supabase.table("contracts").insert(row).execute()
        if not resp.data:
            raise StateConflictError("Failed to create contract")
        contract = resp.data[0]
        logger.info(f"[Contract] ✅ Created {contract['id']} in DB")
    else:
        content_hash = f"sha256:{hashlib.sha256(content_md.encode()).hexdigest()}"
        contract = {
            "id": _gen_id("cont"),
            "project_id": project_id,
            "title": f"TrustCase 專案合約 - {project.get('title', project_id)}",
            "content_md": content_md,
            "version": 1,
            "status": "draft",
            "final_doc_hash": content_hash,
            "created_at": _now(),
            "updated_at": _now(),
        }
        _contracts[contract["id"]] = contract
        _signatures[contract["id"]] = []

    await audit.log_action(project_id, user_id, "contract_generated", {
        "contract_id": contract["id"],
        "final_doc_hash": contract.get("final_doc_hash", ""),
    })

    return contract


async def sign(contract_id: str, user_id: str, agreed_to_terms: bool, ip_address: str = "0.0.0.0") -> dict:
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

    if contract["status"] not in ("draft", "pending_signature"):
        raise StateConflictError(f"Cannot sign contract in '{contract['status']}' status")

    project = await _get_project(contract["project_id"])
    is_client = project.get("client_id") == user_id
    is_freelancer = project.get("freelancer_id") == user_id
    if not is_client and not is_freelancer:
        raise ForbiddenError("Only project participants can sign the contract")

    # Check duplicate signature
    if _db():
        existing_sig = supabase.table("contract_signatures") \
            .select("id").eq("contract_id", contract_id).eq("user_id", user_id).execute()
        if existing_sig.data:
            raise StateConflictError("You have already signed this contract")
    else:
        sigs = _signatures.get(contract_id, [])
        if any(s["user_id"] == user_id for s in sigs):
            raise StateConflictError("You have already signed this contract")

    role = "client" if is_client else "freelancer"
    now = _now()
    doc_hash = contract.get("final_doc_hash", "")
    sig_hash = hashlib.sha256(f"{doc_hash}|{user_id}|{now}".encode()).hexdigest()

    if _db():
        # Insert into contract_signatures (doc_hash auto-set by trigger)
        sig_row = {
            "contract_id": contract_id,
            "user_id": user_id,
            "signature_method": "electronic",
            "signature_ip": ip_address,
            "signature_hash": sig_hash,
            "signature_data": {"role": role, "agreed_to_terms": True},
        }
        supabase.table("contract_signatures").insert(sig_row).execute()

        # Count signatures to determine new status
        all_sigs = supabase.table("contract_signatures") \
            .select("id").eq("contract_id", contract_id).execute()
        sig_count = len(all_sigs.data) if all_sigs.data else 0

        new_status = "active" if sig_count >= 2 else "pending_signature"
        update_data = {"status": new_status}
        if new_status == "active":
            update_data["signed_at"] = now

        resp = supabase.table("contracts").update(update_data) \
            .eq("id", contract_id).execute()
        contract = resp.data[0] if resp.data else {**contract, **update_data}
    else:
        sig = {"id": _gen_id("sig"), "user_id": user_id, "role": role,
               "signed_at": now, "ip_address": ip_address}
        _signatures.setdefault(contract_id, []).append(sig)
        sigs = _signatures[contract_id]
        new_status = "active" if len(sigs) >= 2 else "pending_signature"
        contract["status"] = new_status
        contract["updated_at"] = now

    await audit.log_action(contract["project_id"], user_id, "contract_signed", {
        "contract_id": contract_id,
        "role": role,
        "status": contract["status"],
    })

    return await _attach_signatures(contract)


async def _attach_signatures(contract: dict) -> dict:
    """Attach signature info (signed_by_client, signed_by_freelancer) to contract dict."""
    if not contract:
        return contract
    contract_id = contract["id"]
    if _db():
        sigs = supabase.table("contract_signatures") \
            .select("user_id, signature_data, signed_at") \
            .eq("contract_id", contract_id).execute()
        sig_list = sigs.data or []
    else:
        sig_list = _signatures.get(contract_id, [])

    contract["signed_by_client"] = False
    contract["signed_by_freelancer"] = False
    for sig in sig_list:
        role = (sig.get("signature_data") or {}).get("role") or sig.get("role")
        if role == "client":
            contract["signed_by_client"] = True
        elif role == "freelancer":
            contract["signed_by_freelancer"] = True
    return contract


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

    if user_id:
        project = await _get_project(contract["project_id"])
        if project.get("client_id") != user_id and project.get("freelancer_id") != user_id:
            raise ForbiddenError("Only project participants can view this contract")

    return await _attach_signatures(contract)


async def get_by_project(project_id: str) -> Optional[dict]:
    if _db():
        resp = supabase.table("contracts").select("*") \
            .eq("project_id", project_id).order("created_at", desc=True).limit(1).execute()
<<<<<<< HEAD
        contract = resp.data[0] if resp.data else None
    else:
        contract = next((c for c in _contracts.values() if c["project_id"] == project_id), None)
    return await _attach_signatures(contract) if contract else None
=======
        return resp.data[0] if resp.data else None
    return next((c for c in _contracts.values() if c["project_id"] == project_id), None)
>>>>>>> origin/trustcase_dev_v2


async def list_by_user(user_id: str, status: Optional[str] = None, limit: int = 20, cursor: Optional[str] = None) -> dict:
    if _db():
        proj_c = supabase.table("projects").select("id").eq("client_id", user_id).execute()
        proj_f = supabase.table("projects").select("id").eq("freelancer_id", user_id).execute()
        project_ids = [p["id"] for p in (proj_c.data or [])] + [p["id"] for p in (proj_f.data or [])]

        if not project_ids:
            return {"data": [], "has_more": False, "next_cursor": None}

        query = supabase.table("contracts").select("*") \
            .in_("project_id", project_ids).order("created_at", desc=True)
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
<<<<<<< HEAD
        enriched = [await _attach_signatures(c) for c in items]
        return {"data": enriched, "has_more": has_more,
=======
        return {"data": items, "has_more": has_more,
>>>>>>> origin/trustcase_dev_v2
                "next_cursor": items[-1]["created_at"] if has_more and items else None}
    else:
        user_pids = [p["id"] for p in _projects.values()
                     if p.get("client_id") == user_id or p.get("freelancer_id") == user_id]
        items = [c for c in _contracts.values() if c["project_id"] in user_pids]
        if status:
            items = [c for c in items if c["status"] == status]
        items.sort(key=lambda x: x["created_at"], reverse=True)
        page = items[:limit]
<<<<<<< HEAD
        enriched = [await _attach_signatures(c) for c in page]
        return {"data": enriched, "has_more": len(items) > limit, "next_cursor": None}
=======
        return {"data": page, "has_more": len(items) > limit, "next_cursor": None}
>>>>>>> origin/trustcase_dev_v2


def _seed_project(proj: dict):
    _projects[proj["id"]] = proj

def _clear():
    _contracts.clear()
    _signatures.clear()
    _projects.clear()
