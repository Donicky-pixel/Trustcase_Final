from typing import Dict, Optional
from models.project_state import ProjectStatus, is_valid_transition, TRANSITION_MAP
from core.event_bus import event_bus
from fastapi import HTTPException



class ProjectService:
    def __init__(self):
        pass

    async def create_project(self, project_id: str, project_data: dict):
        """建立草稿"""
        project = {
            "id": project_id,
            **project_data,
            "status": ProjectStatus.DRAFT
        }
        # MOCK_DB[project_id] = project  <-- Removed: Storage moved to handler
        # print(f"[DB] Inserted project {project_id} with status {ProjectStatus.DRAFT}") <-- Removed
        
        # 初始建立發送事件，交由 Handler 寫入 DB
        results = await event_bus.emit("project_created", project_id=project_id, project_data=project)
        
        # 檢查是否有任何處理器失敗
        for result in results:
            if isinstance(result, Exception):
                print(f"[ProjectService] Event handler failed: {result}")
                raise HTTPException(status_code=500, detail=f"Failed to save project: {str(result)}")
                
        return project

    async def get_project(self, project_id: str) -> Optional[Dict]:
        # TODO: Implement get_project from Supabase if needed
        return None

    async def update_status(self, project_id: str, new_status: ProjectStatus):
        """
        核心狀態變更邏輯：
        1. 驗證
        2. 更新
        3. 廣播
        """
        
        # TODO: Retrieve project from Supabase
        # project = MOCK_DB.get(project_id)
        project = None # Placeholder
        if not project:
            raise HTTPException(status_code=404, detail="Project not found")

        current_status = project["status"]
        
        # 1. 驗證合法性
        if not is_valid_transition(current_status, new_status):
            allowed = TRANSITION_MAP.get(current_status, [])
            raise HTTPException(
                status_code=400, 
                detail=f"Invalid transition from {current_status} to {new_status}. Allowed: {allowed}"
            )

        # 2. 更新資料庫
        project["status"] = new_status
        print(f"[DB] Updated project {project_id} status to {new_status}")

        # 3. 廣播事件
        # 發出 "project_status_changed" 事件，帶上相關參數
        await event_bus.emit(
            "project_status_changed", 
            project_id=project_id, 
            old_status=current_status, 
            new_status=new_status
        )

        return project

project_service = ProjectService()
