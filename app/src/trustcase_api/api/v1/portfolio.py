from fastapi import APIRouter, HTTPException, Depends
from supabase import Client
from src.trustcase_api.api.deps import get_db
from src.trustcase_api.schemas.portfolio import PortfolioCreate , PortfolioUpdate

router = APIRouter()

# @router.get("/{user_id}")
# async def get_portfolio(user_id: str, supabase: Client = Depends(get_db)):
#     """
#     獲取使用者作品集
#     """
#     try:
#         result = supabase.table("user_portfolio_items") \
#             .select("*, primary_skill_id:skills(name, category)") \
#             .eq("user_id", user_id) \
#             .execute()
        
#         return result.data
#     except Exception as e:
#         raise HTTPException(status_code=400, detail=str(e))



# @router.post("/{user_id}")
# async def create_portfolio_item(user_id: str, item: PortfolioCreate, supabase: Client = Depends(get_db)):
#     """
#     新增使用者作品集項目
#     """
#     try:
#         new_item = {
#             "user_id": user_id,
#             "title": item.title,
#             "description": item.description,
#             "thumbnail_url": item.thumbnail_url,
#             "project_url": item.project_url,
#             "technologies": item.technologies,
#             "primary_skill_id": item.primary_skill_id,
#             "order_index": item.order_index,
#             "start_date": item.start_date,
#             "end_date": item.end_date
#         }

#         result = supabase.table("user_portfolio_items").insert(new_item).execute()
#         return {"status": "作品新增成功", "data": result.data}
#     except Exception as e:
#         raise HTTPException(status_code=400, detail=str(e))

@router.get("/{user_id}")
async def get_portfolio(user_id: str, supabase: Client = Depends(get_db)):
    """
    獲取使用者作品集
    """
    try:
        result = supabase.table("user_portfolio_items") \
            .select("*, skills(name, category)") \
            .eq("user_id", user_id) \
            .execute()
        
        return result.data
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

# 🚀 確保這一行前面「完全沒有」空格
@router.post("")
async def create_portfolio_item(item: PortfolioCreate, supabase: Client = Depends(get_db)):
    """
    新增使用者作品集項目
    """
    try:
        new_item = {
            "user_id": item.user_id,
            "title": item.title,
            "description": item.description,
            "thumbnail_url": item.thumbnail_url,
            "project_url": item.project_url,
            "technologies": item.technologies,
            "primary_skill_id": item.primary_skill_id,
            "order_index": item.order_index,
            "start_date": item.start_date,
            "end_date": item.end_date
        }

        result = supabase.table("user_portfolio_items").insert(new_item).execute()
        return {"status": "作品新增成功", "data": result.data}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.patch("/{item_id}")
async def update_portfolio_item(item_id: str, item: PortfolioUpdate, supabase: Client = Depends(get_db)):
    try:
        # 🚀 使用 model_dump (Pydantic v2) 並排除未設定的欄位
        update_data = item.model_dump(exclude_unset=True)

        if not update_data:
            raise HTTPException(status_code=400, detail="沒有提供任何要更新的內容")

        result = supabase.table("user_portfolio_items") \
            .update(update_data) \
            .eq("id", item_id) \
            .execute()

        if not result.data:
            raise HTTPException(status_code=404, detail="找不到該作品，更新失敗")

        return {"status": "作品更新成功", "data": result.data}
    except Exception as e:
        # 印出錯誤方便 debug
        print(f"Update Error: {e}") 
        raise HTTPException(status_code=400, detail=str(e))
        

@router.delete("/{item_id}")
async def delete_portfolio_item(item_id: str, supabase: Client = Depends(get_db)):
    """
    刪除特定作品集項目
    """
    try:
        # 在 Supabase 中執行刪除
        # .eq("id", item_id) 確保我們只刪除那一筆資料
        result = supabase.table("user_portfolio_items").delete().eq("id", item_id).execute()

        # 檢查是否有真的刪除到資料 (如果 id 不存在，result.data 會是空的)
        if not result.data:
            raise HTTPException(status_code=404, detail="找不到該作品項目，無法刪除")

        return {"status": "作品刪除成功", "data": result.data}
    
    except Exception as e:
        # 捕捉所有可能的錯誤並回傳 400
        raise HTTPException(status_code=400, detail=str(e))