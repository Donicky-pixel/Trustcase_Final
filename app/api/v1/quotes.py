from fastapi import APIRouter, HTTPException, Depends, Path
<<<<<<< HEAD
from typing import List, Optional
from schemas.quote import QuoteCreateRequest, QuoteResponse, QuoteUpdateStatusRequest
from services.quote_service import quote_service
from api.v1.deps import get_current_user, require_client, require_freelancer
from models.user import IdentityType
=======
from typing import List
from schemas.quote import QuoteCreateRequest, QuoteResponse, QuoteUpdateStatusRequest
from services.quote_service import quote_service
from api.v1.deps import get_current_user, require_client, require_freelancer
>>>>>>> origin/trustcase_dev_v2
from models.quote_state import QuoteStatus
from models.project_state import ProjectStatus
from services.project_service import project_service

api_router_quotes = APIRouter()

@api_router_quotes.post("/projects/{project_id}/quotes", response_model=QuoteResponse)
async def submit_quote(
    data: QuoteCreateRequest, 
    project_id: str = Path(...), 
    current_user: dict = Depends(require_freelancer)
):
    """接案者提交報價 (P0)"""
    freelancer_id = current_user.get("id")
    if not freelancer_id:
        raise HTTPException(status_code=401, detail="User ID not found in current session.")
        
    created_quote = await quote_service.submit_quote(project_id, freelancer_id, data.dict())
    return created_quote

@api_router_quotes.get("/projects/{project_id}/quotes", response_model=List[QuoteResponse])
async def get_quotes(
    project_id: str = Path(...), 
    current_user: dict = Depends(require_client)
):
    """案主取得專案底下的所有報價 (P1)"""
<<<<<<< HEAD
    project = await project_service.get_project(project_id)
    if project["client_id"] != current_user["id"]:
        raise HTTPException(status_code=403, detail="Only the project owner can view quotes")
    quotes = await quote_service.get_project_quotes(project_id)
    return quotes

@api_router_quotes.get("/quotes/my", response_model=List[QuoteResponse])
async def get_all_my_quotes(
    current_user: dict = Depends(require_freelancer)
):
    """接案者取得自己的所有報價紀錄 (P0)"""
    freelancer_id = current_user.get("id")
    if not freelancer_id:
        raise HTTPException(status_code=401, detail="User ID not found in current session.")
        
    quotes = await quote_service.get_my_quotes(freelancer_id)
    return quotes

@api_router_quotes.get("/projects/{project_id}/quotes/my", response_model=Optional[QuoteResponse])
async def get_my_quote(
    project_id: str = Path(...),
    current_user: dict = Depends(get_current_user)
):
    """取得自己在該專案的報價（非 freelancer/hybrid 身份回傳 null）"""
    identity = current_user.get("identity_type")
    if identity not in [IdentityType.FREELANCER.value, IdentityType.HYBRID.value]:
        return None

    freelancer_id = current_user.get("id")
    if not freelancer_id:
        raise HTTPException(status_code=401, detail="User ID not found in current session.")

    quote = await quote_service.get_my_quote(project_id, freelancer_id)
    return quote

=======
    # 這裡可以額外檢查 project_id 是否為該 client 的專案，為了簡單先省略
    quotes = await quote_service.get_project_quotes(project_id)
    return quotes

>>>>>>> origin/trustcase_dev_v2
@api_router_quotes.patch("/projects/{project_id}/quotes/{quote_id}/status", response_model=QuoteResponse)
async def update_quote_status(
    data: QuoteUpdateStatusRequest,
    project_id: str = Path(...), 
    quote_id: str = Path(...), 
    current_user: dict = Depends(require_client)
):
    """
    案主更新報價狀態 (Shortlist, Reject, Accept, 等)
    """
<<<<<<< HEAD
    project = await project_service.get_project(project_id)
    if project["client_id"] != current_user["id"]:
        raise HTTPException(status_code=403, detail="Only the project owner can update quote status")
    updated_quote = await quote_service.update_quote_status(quote_id, data.status, data.feedback)
    
    if data.status == QuoteStatus.SHORTLISTED:
        current_project = await project_service.get_project(project_id)
        if current_project["status"] != ProjectStatus.NEGOTIATING.value:
            await project_service.update_status(project_id, ProjectStatus.NEGOTIATING, current_user["id"])
    elif data.status == QuoteStatus.VIEWED:
        # 取消選定：如果沒有其他 shortlisted 的報價，專案退回 published
        all_quotes = await quote_service.get_project_quotes(project_id)
        still_shortlisted = [q for q in all_quotes if q["status"] == "shortlisted"]
        if not still_shortlisted:
            current_project = await project_service.get_project(project_id)
            if current_project["status"] == ProjectStatus.NEGOTIATING.value:
                await project_service.update_status(project_id, ProjectStatus.PUBLISHED, current_user["id"])
    elif data.status == QuoteStatus.ACCEPTED:
        # 紀錄接受的報價於 project，同時寫入金額與接案者
        update_fields: dict = {"accepted_quote_id": quote_id}
        if updated_quote.get("full_project_amount"):
            update_fields["total_amount"] = float(updated_quote["full_project_amount"])
        if updated_quote.get("freelancer_id"):
            update_fields["freelancer_id"] = updated_quote["freelancer_id"]
        await project_service.update_project(project_id, update_fields)
        # 透過 update_status 觸發 audit log 與事件
        await project_service.update_status(project_id, ProjectStatus.ACTIVE, current_user["id"])

        # 自動拒絕其他報價
        all_quotes = await quote_service.get_project_quotes(project_id)
        for q in all_quotes:
            if q["id"] != quote_id and q["status"] not in ("accepted", "rejected", "withdrawn"):
                await quote_service.update_quote_status(q["id"], QuoteStatus.REJECTED, "另一報價已被接受")

    return updated_quote

@api_router_quotes.post("/projects/{project_id}/quotes/{quote_id}/withdraw", response_model=QuoteResponse)
async def withdraw_quote(
    project_id: str = Path(...), 
    quote_id: str = Path(...), 
    current_user: dict = Depends(require_freelancer)
):
    """接案者撤回報價"""
    freelancer_id = current_user.get("id")
    if not freelancer_id:
        raise HTTPException(status_code=401, detail="User ID not found in current session.")
        
    withdrawn_quote = await quote_service.withdraw_quote(quote_id, freelancer_id)
    return withdrawn_quote
=======
    updated_quote = await quote_service.update_quote_status(quote_id, data.status, data.feedback)
    
    if data.status == QuoteStatus.SHORTLISTED:
        await project_service.update_status(project_id, ProjectStatus.NEGOTIATING)
    elif data.status == QuoteStatus.ACCEPTED:
        # 紀錄接受的報價於 project
        await project_service.update_project(project_id, {"accepted_quote_id": quote_id})
        # 狀態推進到 ACTIVE
        await project_service.update_status(project_id, ProjectStatus.ACTIVE)
        
    return updated_quote
>>>>>>> origin/trustcase_dev_v2
