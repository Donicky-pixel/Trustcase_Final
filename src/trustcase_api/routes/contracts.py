# ============================================================
# TrustCase API - Contract Routes
# 對應: TrustCase_API_Specification.md §7.3
# ============================================================

from fastapi import APIRouter, Depends, Query, Request
from typing import Optional

from ..core.auth import AuthContext, get_current_user
from ..schemas.common import ContractGenerate, ContractSign
from ..services import contract as contract_svc

router = APIRouter(tags=["Contracts"])


@router.post("/projects/{project_id}/contract", status_code=201)
async def generate_contract(project_id: str, body: ContractGenerate, auth: AuthContext = Depends(get_current_user)):
    return await contract_svc.generate(project_id, auth.user_id, body.terms)


@router.post("/contracts/{contract_id}/sign")
async def sign_contract(contract_id: str, body: ContractSign, request: Request, auth: AuthContext = Depends(get_current_user)):
    ip = request.client.host if request.client else "0.0.0.0"
    return await contract_svc.sign(contract_id, auth.user_id, body.agreed_to_terms, ip)


@router.get("/contracts/{contract_id}")
async def get_contract(contract_id: str, auth: AuthContext = Depends(get_current_user)):
    contract = await contract_svc.get_by_id(contract_id, auth.user_id)
    if not contract:
        return {"error": {"type": "not_found_error", "code": "resource_not_found", "message": "Contract not found"}}
    return contract


@router.get("/users/me/contracts")
async def list_my_contracts(
    status: Optional[str] = None,
    limit: int = Query(20, ge=1, le=100),
    cursor: Optional[str] = None,
    auth: AuthContext = Depends(get_current_user),
):
    return await contract_svc.list_by_user(auth.user_id, status, limit, cursor)
