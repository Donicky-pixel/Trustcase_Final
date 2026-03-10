"""
作品集服務層 (Portfolio Service)
業務邏輯：查詢、新增、更新、刪除作品集項目
"""
from supabase import Client
from fastapi import HTTPException


async def get_portfolio(supabase: Client, actual_id: str) -> list:
    """查詢使用者所有作品集"""
    result = (
        supabase.table("user_portfolio_items")
        .select("*, skills(name, category)")
        .eq("user_id", actual_id)
        .execute()
    )
    return result.data


async def create_portfolio_item(supabase: Client, actual_id: str, item: dict) -> dict:
    """新增作品集項目"""
    new_item = {
        "user_id": actual_id,
        "title": item.get("title"),
        "description": item.get("description"),
        "thumbnail_url": item.get("thumbnail_url"),
        "project_url": item.get("project_url"),
        "technologies": item.get("technologies"),
        "primary_skill_id": item.get("primary_skill_id"),
        "order_index": item.get("order_index"),
        "start_date": item.get("start_date"),
        "end_date": item.get("end_date"),
    }
    result = supabase.table("user_portfolio_items").insert(new_item).execute()
    return {"status": "作品新增成功", "data": result.data}


async def update_portfolio_item(supabase: Client, item_id: str, update_data: dict) -> dict:
    """更新作品集項目"""
    if not update_data:
        raise HTTPException(status_code=400, detail="沒有提供任何要更新的內容")
    result = supabase.table("user_portfolio_items").update(update_data).eq("id", item_id).execute()
    if not result.data:
        raise HTTPException(status_code=404, detail="找不到該作品，更新失敗")
    return {"status": "作品更新成功", "data": result.data}


async def delete_portfolio_item(supabase: Client, item_id: str) -> dict:
    """刪除作品集項目"""
    result = supabase.table("user_portfolio_items").delete().eq("id", item_id).execute()
    if not result.data:
        raise HTTPException(status_code=404, detail="找不到該作品項目，無法刪除")
    return {"status": "作品刪除成功", "data": result.data}
