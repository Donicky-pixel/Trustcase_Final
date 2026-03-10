from fastapi import APIRouter, HTTPException, Depends
from supabase import Client
from api.deps import get_db, resolve_user_id
from api.v1.deps import get_current_user
from schemas.portfolio import PortfolioCreate, PortfolioUpdate
from services import portfolio_service

router = APIRouter()


@router.get("/{user_id}")
async def get_portfolio(user_id: str, supabase: Client = Depends(get_db), current_user: dict = Depends(get_current_user)):
    """獲取使用者作品集"""
    try:
        actual_id = await resolve_user_id(user_id, supabase)
        return await portfolio_service.get_portfolio(supabase, actual_id)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("")
async def create_portfolio_item(item: PortfolioCreate, supabase: Client = Depends(get_db), current_user: dict = Depends(get_current_user)):
    """新增使用者作品集項目"""
    try:
        return await portfolio_service.create_portfolio_item(supabase, current_user["id"], item.dict())
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.patch("/{item_id}")
async def update_portfolio_item(item_id: str, item: PortfolioUpdate, supabase: Client = Depends(get_db), current_user: dict = Depends(get_current_user)):
    """更新作品集項目"""
    try:
        # 驗證此作品集項目屬於當前使用者
        record = supabase.table("user_portfolio_items").select("user_id").eq("id", item_id).maybe_single().execute()
        if not record.data:
            raise HTTPException(status_code=404, detail="找不到該作品項目")
        if record.data["user_id"] != current_user["id"]:
            raise HTTPException(status_code=403, detail="Cannot modify another user's portfolio item")
        return await portfolio_service.update_portfolio_item(supabase, item_id, item.model_dump(exclude_unset=True))
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.delete("/{item_id}")
async def delete_portfolio_item(item_id: str, supabase: Client = Depends(get_db), current_user: dict = Depends(get_current_user)):
    """刪除特定作品集項目"""
    try:
        # 驗證此作品集項目屬於當前使用者
        record = supabase.table("user_portfolio_items").select("user_id").eq("id", item_id).maybe_single().execute()
        if not record.data:
            raise HTTPException(status_code=404, detail="找不到該作品項目")
        if record.data["user_id"] != current_user["id"]:
            raise HTTPException(status_code=403, detail="Cannot delete another user's portfolio item")
        return await portfolio_service.delete_portfolio_item(supabase, item_id)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
