from fastapi import APIRouter, HTTPException, Depends
from supabase import Client
from src.trustcase_api.api.deps import get_db, resolve_user_id
from src.trustcase_api.schemas.portfolio import PortfolioCreate, PortfolioUpdate
from src.trustcase_api.services import portfolio_service

router = APIRouter()


@router.get("/{user_id}")
async def get_portfolio(user_id: str, supabase: Client = Depends(get_db)):
    """獲取使用者作品集"""
    try:
        actual_id = await resolve_user_id(user_id, supabase)
        return await portfolio_service.get_portfolio(supabase, actual_id)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("")
async def create_portfolio_item(item: PortfolioCreate, supabase: Client = Depends(get_db)):
    """新增使用者作品集項目"""
    try:
        actual_id = await resolve_user_id(item.user_id, supabase)
        return await portfolio_service.create_portfolio_item(supabase, actual_id, item.dict())
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.patch("/{item_id}")
async def update_portfolio_item(item_id: str, item: PortfolioUpdate, supabase: Client = Depends(get_db)):
    """更新作品集項目"""
    try:
        return await portfolio_service.update_portfolio_item(supabase, item_id, item.model_dump(exclude_unset=True))
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.delete("/{item_id}")
async def delete_portfolio_item(item_id: str, supabase: Client = Depends(get_db)):
    """刪除特定作品集項目"""
    try:
        return await portfolio_service.delete_portfolio_item(supabase, item_id)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))