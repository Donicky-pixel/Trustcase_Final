import uuid
from datetime import datetime, timezone
from typing import Dict, Optional, List, Any, Tuple
from fastapi import HTTPException
from models.project_state import ProjectStatus, is_valid_transition, TRANSITION_MAP
from core.event_bus import event_bus
from core.database import supabase
import postgrest


class ProjectService:
    def __init__(self):
        pass

    def _sanitize_data(self, data: dict) -> dict:
        """過濾出 DB 表格中真實存在的欄位"""
        valid_columns = {
            "client_id",
            "freelancer_id",
            "team_id",
            "category_id",
            "title",
            "description",
            "project_type",
            "status",
            "budget_type",
            "budget_min",
            "budget_max",
            "hourly_rate",
            "currency",
            "accepted_quote_id",
            "estimated_hours",
            "total_amount",
            "escrowed_amount",
            "released_amount",
            "is_poc",
            "poc_parent_project_id",
            "poc_amount",
            "template_id",
            "completion_score",
            "start_date",
            "estimated_end_date",
            "actual_end_date",
        }
        filtered = {
            k: v for k, v in data.items() if k in valid_columns and v is not None
        }

        # Format dates
        for date_col in ["start_date", "estimated_end_date", "actual_end_date"]:
            if date_col in filtered and filtered[date_col]:
                # 如果是 datetime/date object，轉換為 ISO 字串供 supabase 使用
                if hasattr(filtered[date_col], "isoformat"):
                    filtered[date_col] = filtered[date_col].isoformat()
        return filtered

    async def create_project(self, project_data: dict) -> Dict:
        """建立草稿或新專案"""
        clean_data = self._sanitize_data(project_data)
        if "status" not in clean_data:
            clean_data["status"] = ProjectStatus.DRAFT.value

        try:
            response = supabase.table("projects").insert(clean_data).execute()
        except postgrest.exceptions.APIError as e:
            raise HTTPException(status_code=400, detail=f"Database Error: {e.message}")

        if not response.data:
            raise HTTPException(status_code=500, detail="Failed to create project")

        project = response.data[0]

        # 發射事件
        await event_bus.emit(
            "project_created", project_id=project["id"], project_data=project
        )
        return project

    async def create_and_publish_project(self, project_data: dict) -> Dict:
        """建立草稿並立刻發布"""
        project = await self.create_project(project_data)
        updated_project = await self.update_status(
            project["id"], ProjectStatus.PUBLISHED
        )
        return updated_project

    async def get_projects(
        self,
        skip: int = 0,
        limit: int = 10,
        status: Optional[str] = None,
        client_id: Optional[str] = None,
    ) -> Tuple[List[Dict], int]:
        """列出專案支援分頁及基礎過濾"""
        query = supabase.table("projects").select("*", count="exact")

        if status:
            query = query.eq("status", status)
        if client_id:
            query = query.eq("client_id", client_id)

        # 分頁 (Supabase 使用 range)
        response = (
            query.order("created_at", desc=True).range(skip, skip + limit - 1).execute()
        )

        return response.data, response.count or 0

    async def get_project(self, project_id: str) -> Dict:
        """取得單一專案詳情"""
        response = supabase.table("projects").select("*").eq("id", project_id).execute()
        if not response.data:
            raise HTTPException(status_code=404, detail="Project not found")
        return response.data[0]

    async def update_project(self, project_id: str, update_data: dict) -> Dict:
        """繼續編輯草稿或是部分更新"""
        # 1. 確保專案存在
        existing = await self.get_project(project_id)

        clean_data = self._sanitize_data(update_data)
        if not clean_data:
            return existing  # 無需更新

        try:
            response = (
                supabase.table("projects")
                .update(clean_data)
                .eq("id", project_id)
                .execute()
            )
        except postgrest.exceptions.APIError as e:
            raise HTTPException(status_code=400, detail=f"Database Error: {e.message}")

        if not response.data:
            raise HTTPException(status_code=500, detail="Failed to update project")

        updated = response.data[0]
        await event_bus.emit(
            "project_updated", project_id=project_id, project_data=updated
        )
        return updated

    async def delete_draft(self, project_id: str) -> bool:
        """刪除專案 (僅限草稿)"""
        existing = await self.get_project(project_id)
        if existing["status"] != ProjectStatus.DRAFT.value:
            raise HTTPException(status_code=400, detail="Only drafts can be deleted")

        supabase.table("projects").delete().eq("id", project_id).execute()
        return True

    async def update_status(self, project_id: str, new_status: ProjectStatus) -> Dict:
        """變更狀態的核心邏輯"""
        existing = await self.get_project(project_id)
        current_status = existing["status"]

        # 將字串轉為 enum member 如果可能
        try:
            current_enum = ProjectStatus(current_status)
        except ValueError:
            raise HTTPException(
                status_code=500, detail=f"Unknown DB status: {current_status}"
            )

        if not is_valid_transition(current_enum, new_status):
            allowed = TRANSITION_MAP.get(current_enum, [])
            allowed_values = [s.value for s in allowed]
            raise HTTPException(
                status_code=400,
                detail=f"Invalid transition from {current_status} to {new_status.value}. Allowed: {allowed_values}",
            )

        response = (
            supabase.table("projects")
            .update({"status": new_status.value})
            .eq("id", project_id)
            .execute()
        )
        if not response.data:
            raise HTTPException(
                status_code=500, detail="Failed to update project status"
            )

        updated = response.data[0]

        # 廣播事件
        await event_bus.emit(
            "project_status_changed",
            project_id=project_id,
            old_status=current_status,
            new_status=new_status.value,
        )
        return updated

    async def shortlist_quote(self, project_id: str, quote_id: str) -> Dict:
        """將報價設為 shortlisted，並將專案狀態自動改為 negotiating"""
        # 1. 更新 quotes 資料表狀態
        quote_response = (
            supabase.table("quotes")
            .update({"status": "shortlisted"})
            .eq("id", quote_id)
            .execute()
        )

        if not quote_response.data:
            raise HTTPException(
                status_code=404, detail=f"Quote {quote_id} not found or update failed"
            )

        # 2. 更新專案狀態
        updated_project = await self.update_status(
            project_id, ProjectStatus.NEGOTIATING
        )
        return updated_project

    async def complete_project(self, project_id: str, completion_score: int) -> Dict:
        """完成專案並處理評分與撥款觸發"""
        # 1. Update completion score and actual end date
        update_data = {
            "completion_score": completion_score,
            "actual_end_date": datetime.now(timezone.utc).isoformat(),
        }
        await self.update_project(project_id, update_data)

        # 2. Update status to COMPLETED (Which emits project_status_changed event)
        updated_project = await self.update_status(project_id, ProjectStatus.COMPLETED)
        return updated_project


project_service = ProjectService()
