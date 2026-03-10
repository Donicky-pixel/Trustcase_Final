import logging
from typing import Dict, Any, List, Optional
from core.database import supabase
from models.quote_state import QuoteStatus, is_valid_transition
import postgrest
from fastapi import HTTPException

logger = logging.getLogger(__name__)

class QuoteService:
    def _handle_supabase_error(self, e: Exception, context: str):
        """處理 Supabase 錯誤，避免 500 錯誤導致 CORS 問題"""
        logger.error(f"Supabase error during {context}: {str(e)}")
        if isinstance(e, postgrest.exceptions.APIError):
            # API 錯誤通常是資料層級 (Constraint, type mismatch 等)
            raise HTTPException(status_code=400, detail=f"Database error: {e.message}")
        # 其他未預期的例外，由於 FastAPI 遇 500 可能會阻斷 CORS Header，改為拋出 400 提示內部資料錯誤或是自行處理 CORS Header。
        # 這裡遵照使用者提示，將未處理的錯誤轉為 HTTPException 統一處理。
        raise HTTPException(status_code=400, detail=f"An unexpected data error occurred: {str(e)}")

    async def submit_quote(self, project_id: str, freelancer_id: str, data_dict: Dict[str, Any]) -> Dict[str, Any]:
        """提交報價"""
        # 0. 檢查專案狀態
        project = supabase.table("projects").select("status").eq("id", project_id).execute()
        if not project.data or project.data[0]["status"] not in ("published", "negotiating"):
            raise HTTPException(status_code=400, detail="只能對已發布的專案投標")

        # 1. 檢查是否已經有未撤回/未拒絕的報價
        existing_quote = await self.get_my_quote(project_id, freelancer_id)
        if existing_quote and existing_quote.get("status") not in [QuoteStatus.REJECTED.value, QuoteStatus.WITHDRAWN.value]:
            raise HTTPException(status_code=400, detail="You have already submitted an active quote for this project.")

        # 計算天數
        duration_weeks = data_dict.get("duration_weeks", 0)
        duration_days = duration_weeks * 7
        
        insert_data = {
            "project_id": project_id,
            "freelancer_id": freelancer_id,
            "full_project_amount": data_dict.get("amount"),
            "full_project_duration_days": duration_days,
            "cover_letter": data_dict.get("summary"),
            "status": QuoteStatus.SUBMITTED.value
        }
        
        try:
            response = supabase.table("quotes").insert(insert_data).execute()
            if not response.data:
                raise HTTPException(status_code=400, detail="Failed to create quote. No data returned.")
            return response.data[0]
        except Exception as e:
            self._handle_supabase_error(e, "submit_quote")

    async def get_project_quotes(self, project_id: str) -> List[Dict[str, Any]]:
        """取得專案的所有報價 (通常給 Client 看)"""
        try:
            response = supabase.table("quotes").select("*, freelancer:users!freelancer_id(display_name, avatar_url)").eq("project_id", project_id).execute()
            return response.data
        except Exception as e:
            self._handle_supabase_error(e, "get_project_quotes")

    async def update_quote_status(self, quote_id: str, new_status: QuoteStatus, feedback: Optional[str] = None) -> Dict[str, Any]:
        """更新報價狀態 (由 Client 執行)"""
        try:
            # 1. 取得舊狀態
            response = supabase.table("quotes").select("status").eq("id", quote_id).execute()
            if not response.data:
                raise HTTPException(status_code=404, detail="Quote not found")
                
            current_status = QuoteStatus(response.data[0]["status"])
            
            # 2. 檢查是否能轉換
            if not is_valid_transition(current_status, new_status):
                raise HTTPException(
                    status_code=400, 
                    detail=f"Invalid state transition from {current_status.value} to {new_status.value}"
                )
            
            # 3. 更新 DB
            update_data = {"status": new_status.value}
            
            # 若有拒絕理由或反饋
            if feedback:
                if new_status == QuoteStatus.REJECTED:
                    update_data["rejection_reason"] = feedback
                else:
                    update_data["client_feedback"] = feedback
            
            # 紀錄相關時間戳
            try:
                from datetime import datetime, timezone
                now_iso = datetime.now(timezone.utc).isoformat()
                if new_status == QuoteStatus.VIEWED:
                    update_data["viewed_at"] = now_iso
                elif new_status in [QuoteStatus.ACCEPTED, QuoteStatus.REJECTED]:
                    update_data["responded_at"] = now_iso
            except Exception:
                pass # 忽略 timestamp error

            update_res = supabase.table("quotes").update(update_data).eq("id", quote_id).execute()
            if not update_res.data:
                raise HTTPException(status_code=400, detail="Failed to update quote status.")
            return update_res.data[0]
            
        except Exception as e:
            if isinstance(e, HTTPException):
                raise e
            self._handle_supabase_error(e, "update_quote_status")

    async def get_my_quotes(self, freelancer_id: str) -> List[Dict[str, Any]]:
        """取得接案者所有的投標/報價紀錄 (包含專案資訊)"""
        try:
            # 取得報價並 Join 專案資訊
            response = supabase.table("quotes") \
                .select("*, project:projects!project_id(title, status, budget_min, budget_max, budget_type, currency)") \
                .eq("freelancer_id", freelancer_id) \
                .order("created_at", desc=True) \
                .execute()
            return response.data
        except Exception as e:
            self._handle_supabase_error(e, "get_my_quotes")

    async def get_my_quote(self, project_id: str, freelancer_id: str) -> Optional[Dict[str, Any]]:
        """取得特定接案者在該專案的最新報價"""
        try:
            response = supabase.table("quotes").select("*").eq("project_id", project_id).eq("freelancer_id", freelancer_id).order("created_at", desc=True).limit(1).execute()
            if response.data:
                return response.data[0]
            return None
        except Exception as e:
            self._handle_supabase_error(e, "get_my_quote")

    async def withdraw_quote(self, quote_id: str, freelancer_id: str) -> Dict[str, Any]:
        """接案者撤回報價"""
        try:
            # 1. 確認該報價存在且屬於該接案者
            response = supabase.table("quotes").select("*").eq("id", quote_id).eq("freelancer_id", freelancer_id).execute()
            if not response.data:
                raise HTTPException(status_code=404, detail="Quote not found or you do not have permission to withdraw it")
                
            quote = response.data[0]
            current_status = QuoteStatus(quote["status"])
            
            # 2. 檢查是否能轉換至 WITHDRAWN
            if not is_valid_transition(current_status, QuoteStatus.WITHDRAWN):
                raise HTTPException(
                    status_code=400,
                    detail=f"Cannot withdraw quote from status {current_status.value}"
                )
                
            # 3. 更新 DB
            update_data = {"status": QuoteStatus.WITHDRAWN.value}
            
            update_res = supabase.table("quotes").update(update_data).eq("id", quote_id).execute()
            if not update_res.data:
                raise HTTPException(status_code=400, detail="Failed to withdraw quote.")
            return update_res.data[0]
            
        except Exception as e:
            if isinstance(e, HTTPException):
                raise e
            self._handle_supabase_error(e, "withdraw_quote")

quote_service = QuoteService()
