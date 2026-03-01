# ============================================================
# TrustCase API - ContractService
# 對應: TrustCase_Module_Specification.md §模組 4
# Phase 0: In-memory  |  Phase 1: Prisma/SQLAlchemy
# ============================================================

import uuid
import hashlib
import json
from datetime import datetime, timezone
from typing import Optional

from core.errors import (
    NotFoundError, ForbiddenError, StateConflictError,
    ValidationError,
)
from services import audit


_contracts: dict[str, dict] = {}
_projects: dict[str, dict] = {}


def _gen_id(prefix: str) -> str:
    return f"{prefix}_{uuid.uuid4().hex[:16]}"


def _now() -> str:
    return datetime.now(timezone.utc).isoformat()


async def generate(project_id: str, user_id: str, terms: Optional[dict] = None) -> dict:
    project = _projects.get(project_id)
    if not project:
        raise NotFoundError("Project")
    if project["client_id"] != user_id:
        raise ForbiddenError("Only the project client can generate a contract")

    existing = next(
        (c for c in _contracts.values() if c["project_id"] == project_id and c["status"] == "active"),
        None,
    )
    if existing:
        raise StateConflictError("An active contract already exists for this project")

    contract_terms = terms or {
        "scope": "As defined in the project specification",
        "payment_terms": "Milestone-based, NewebPay auth/capture",
        "ip_assignment": "buyout",
        "dispute_resolution": "Platform mediation",
    }

    terms_str = json.dumps(contract_terms, sort_keys=True, ensure_ascii=False)
    content_hash = f"sha256:{hashlib.sha256(terms_str.encode()).hexdigest()}"

    contract = {
        "id": _gen_id("cont"),
        "project_id": project_id,
        "status": "draft",
        "terms": contract_terms,
        "content_hash": content_hash,
        "client_signed_at": None,
        "freelancer_signed_at": None,
        "created_at": _now(),
        "signatures": {},
    }

    _contracts[contract["id"]] = contract

    await audit.log_action(project_id, user_id, "contract_generated", {
        "contract_id": contract["id"],
        "content_hash": content_hash,
    })

    return contract


async def sign(contract_id: str, user_id: str, agreed_to_terms: bool, ip_address: str = "0.0.0.0") -> dict:
    if not agreed_to_terms:
        raise ValidationError("Must agree to terms to sign", "agreed_to_terms")

    contract = _contracts.get(contract_id)
    if not contract:
        raise NotFoundError("Contract")

    if contract["status"] not in ("draft", "pending"):
        raise StateConflictError(f"Cannot sign contract in '{contract['status']}' status")

    project = _projects.get(contract["project_id"])
    if not project:
        raise NotFoundError("Project")

    is_client = project["client_id"] == user_id
    is_freelancer = project.get("freelancer_id") == user_id
    if not is_client and not is_freelancer:
        raise ForbiddenError("Only project participants can sign the contract")

    sig_data = {"user_id": user_id, "ip_address": ip_address, "signed_at": _now()}

    if is_client:
        if contract["signatures"].get("client"):
            raise StateConflictError("Client has already signed this contract")
        contract["signatures"]["client"] = sig_data
        contract["client_signed_at"] = sig_data["signed_at"]
    else:
        if contract["signatures"].get("freelancer"):
            raise StateConflictError("Freelancer has already signed this contract")
        contract["signatures"]["freelancer"] = sig_data
        contract["freelancer_signed_at"] = sig_data["signed_at"]

    if contract["signatures"].get("client") and contract["signatures"].get("freelancer"):
        contract["status"] = "active"
    else:
        contract["status"] = "pending"

    await audit.log_action(contract["project_id"], user_id, "contract_signed", {
        "contract_id": contract["id"],
        "role": "client" if is_client else "freelancer",
        "status": contract["status"],
    })

    return contract


async def get_by_id(contract_id: str, user_id: Optional[str] = None) -> Optional[dict]:
    contract = _contracts.get(contract_id)
    if not contract:
        return None

    if user_id:
        project = _projects.get(contract["project_id"])
        if project and project["client_id"] != user_id and project.get("freelancer_id") != user_id:
            raise ForbiddenError("Only project participants can view this contract")

    return contract


async def get_by_project(project_id: str) -> Optional[dict]:
    return next((c for c in _contracts.values() if c["project_id"] == project_id), None)


async def list_by_user(user_id: str, status: Optional[str] = None, limit: int = 20, cursor: Optional[str] = None) -> dict:
    user_project_ids = [
        p["id"] for p in _projects.values()
        if p["client_id"] == user_id or p.get("freelancer_id") == user_id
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

    page = items[start_idx : start_idx + limit + 1]
    has_more = len(page) > limit
    if has_more:
        page.pop()

    return {"data": page, "has_more": has_more, "next_cursor": page[-1]["id"] if has_more and page else None}


# Test helpers
def _seed_project(proj: dict):
    _projects[proj["id"]] = proj

def _clear():
    _contracts.clear()
    _projects.clear()
