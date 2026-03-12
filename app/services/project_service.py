import logging
import uuid
from datetime import datetime, timezone
from typing import Dict, Optional, List, Any, Tuple
from fastapi import HTTPException
from models.project_state import ProjectStatus, is_valid_transition, TRANSITION_MAP
from core.event_bus import event_bus
from core.database import supabase
from services import audit
import postgrest

logger = logging.getLogger(__name__)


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
        user_id = project.get("client_id", "system")
        updated_project = await self.update_status(
            project["id"], ProjectStatus.PUBLISHED, user_id
        )
        return updated_project

    async def _attach_skills(self, projects: List[Dict]) -> List[Dict]:
        """批次查詢 project_skills + skills，將技能名稱附加到每筆 project"""
        if not projects:
            return projects

        project_ids = [p["id"] for p in projects]
        resp = (
            supabase.table("project_skills")
            .select("project_id, skills(name)")
            .in_("project_id", project_ids)
            .execute()
        )

        # 建立 project_id → [skill_name, ...] 的對照
        skills_map: Dict[str, List[str]] = {}
        for row in (resp.data or []):
            pid = row["project_id"]
            name = row.get("skills", {}).get("name")
            if name:
                skills_map.setdefault(pid, []).append(name)

        for p in projects:
            p["skills"] = skills_map.get(p["id"], [])

        return projects

    async def _attach_clients(self, projects: List[Dict]) -> List[Dict]:
        """批次查詢 users 表，將案主資訊附加到每筆 project"""
        if not projects:
            return projects

        client_ids = list({p["client_id"] for p in projects if p.get("client_id")})
        if not client_ids:
            return projects

        resp = (
            supabase.table("users")
            .select("id, display_name, avatar_url")
            .in_("id", client_ids)
            .execute()
        )

        client_map = {u["id"]: u for u in (resp.data or [])}
        for p in projects:
            user = client_map.get(p.get("client_id"))
            p["client"] = {
                "display_name": user.get("display_name") if user else None,
                "avatar_url": user.get("avatar_url") if user else None,
            } if user else None

        return projects

    async def _attach_bid_counts(self, projects: List[Dict]) -> List[Dict]:
        """批次查詢 quotes 表，附加每個專案的投標數量"""
        if not projects:
            return projects

        project_ids = [p["id"] for p in projects]
        if not project_ids:
            return projects

        resp = (
            supabase.table("quotes")
            .select("project_id")
            .in_("project_id", project_ids)
            .in_("status", ["draft", "submitted", "viewed", "shortlisted", "accepted"])
            .execute()
        )

        # 手動計算每個 project 的 quote 數量
        count_map: Dict[str, int] = {}
        for row in (resp.data or []):
            pid = row["project_id"]
            count_map[pid] = count_map.get(pid, 0) + 1

        for p in projects:
            p["bid_count"] = count_map.get(p["id"], 0)

        return projects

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

        items = await self._attach_skills(response.data)
        items = await self._attach_clients(items)
        items = await self._attach_bid_counts(items)
        return items, response.count or 0

    async def get_project(self, project_id: str) -> Dict:
        """取得單一專案詳情"""
        response = supabase.table("projects").select("*").eq("id", project_id).execute()
        if not response.data:
            raise HTTPException(status_code=404, detail="Project not found")
        items = await self._attach_skills(response.data)
        items = await self._attach_clients(items)
        items = await self._attach_freelancers(items)
        return items[0]

    async def _attach_freelancers(self, projects: List[Dict]) -> List[Dict]:
        """批次查詢 users 表，將接案者資訊附加到每筆 project"""
        if not projects:
            return projects
        freelancer_ids = list({p["freelancer_id"] for p in projects if p.get("freelancer_id")})
        if not freelancer_ids:
            return projects
        resp = (
            supabase.table("users")
            .select("id, display_name, avatar_url")
            .in_("id", freelancer_ids)
            .execute()
        )
        freelancer_map = {u["id"]: u for u in (resp.data or [])}
        for p in projects:
            user = freelancer_map.get(p.get("freelancer_id"))
            p["freelancer"] = {
                "display_name": user.get("display_name") if user else None,
                "avatar_url": user.get("avatar_url") if user else None,
            } if user else None
        return projects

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

    async def update_status(self, project_id: str, new_status: ProjectStatus, user_id: str = "system") -> Dict:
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
            from core.errors import StateConflictError
            raise StateConflictError(
                f"Invalid transition from {current_status} to {new_status.value}. Allowed: {allowed_values}"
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

        # 寫入 audit log
        await audit.log_action(project_id, user_id, "project_status_changed", {
            "old_status": current_status,
            "new_status": new_status.value,
        })

        # 廣播事件
        await event_bus.emit(
            "project_status_changed",
            project_id=project_id,
            old_status=current_status,
            new_status=new_status.value,
        )
        return updated


    async def cancel_project(self, project_id: str, user_id: str) -> Dict:
        """申請取消專案（案主或接案者皆可發起）"""
        existing = await self.get_project(project_id)

        # 只有 client 或 freelancer 可以申請取消
        if existing.get("client_id") != user_id and existing.get("freelancer_id") != user_id:
            from core.errors import ForbiddenError
            raise ForbiddenError("Only project members can request cancellation")

        # 已是終止狀態則不允許重複操作
        if existing.get("status") in ("cancelled", "completed"):
            from core.errors import StateConflictError
            raise StateConflictError(f"Project is already {existing.get('status')}")

        return await self.update_status(project_id, ProjectStatus.CANCELLED, user_id)

    async def shortlist_quote(self, project_id: str, quote_id: str, user_id: str = "system") -> Dict:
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
            project_id, ProjectStatus.NEGOTIATING, user_id
        )
        return updated_project

    async def save_project_skills(self, project_id: str, skill_names: List[str]):
        """將技能名稱列表寫入 project_skills（先查 skills 表取得 id）"""
        if not skill_names:
            return

        try:
            # 查詢 skills 表，取得 name → id 對照
            resp = supabase.table("skills").select("id, name").in_("name", skill_names).execute()
            existing = {row["name"].lower(): row["id"] for row in (resp.data or [])}

            # 批次 insert 到 project_skills（只寫入 skills 表中已存在的）
            rows = [
                {"project_id": project_id, "skill_id": existing[name.lower()]}
                for name in skill_names
                if name.lower() in existing
            ]
            if rows:
                supabase.table("project_skills").insert(rows).execute()
        except Exception as e:
            logger.warning(f"[ProjectService] save_project_skills failed: {e}")

    async def complete_project(self, project_id: str, completion_score: int, user_id: str = "system") -> Dict:
        """完成專案並處理評分與撥款觸發"""
        # 1. Update completion score and actual end date
        update_data = {
            "completion_score": completion_score,
            "actual_end_date": datetime.now(timezone.utc).isoformat(),
        }
        await self.update_project(project_id, update_data)

        # 2. Update status to COMPLETED (Which emits project_status_changed event)
        updated_project = await self.update_status(project_id, ProjectStatus.COMPLETED, user_id)
        return updated_project


project_service = ProjectService()