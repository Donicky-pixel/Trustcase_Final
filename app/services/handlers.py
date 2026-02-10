import asyncio
from models.project_state import ProjectStatus
from core.event_bus import event_bus

# Notification Handler
async def notification_handler(project_id: str, old_status: ProjectStatus, new_status: ProjectStatus):
    """
    監聽專案狀態變更，發送通知
    這裡只關注 OPEN -> IN_PROGRESS，發送通知給案主
    """
    if old_status == ProjectStatus.OPEN and new_status == ProjectStatus.IN_PROGRESS:
        print(f"[Notification Service] Sending email to client for project {project_id}: Your project has been accepted!")
        # 模擬非同步 I/O
        await asyncio.sleep(0.5)
        print(f"[Notification Service] Email sent for project {project_id}.")

# Audit Handler
async def audit_handler(project_id: str, old_status: ProjectStatus, new_status: ProjectStatus):
    """
    監聽所有狀態變更，寫入 audit log
    """
    print(f"[Audit Service] Logging state change for project {project_id}: {old_status} -> {new_status}")
    # 模擬資料庫寫入
    await asyncio.sleep(0.1)
    print(f"[Audit Service] Log saved for project {project_id}.")

async def payment_handler(project_id: str, old_status: ProjectStatus, new_status: ProjectStatus):
    """
    監聽 IN_PROGRESS -> COMPLETED，觸發撥款
    """
    if old_status == ProjectStatus.IN_PROGRESS and new_status == ProjectStatus.COMPLETED:
        print(f"[Payment Service] Releasing funds for project {project_id}.")
        await asyncio.sleep(1.0)
        print(f"[Payment Service] Funds released for project {project_id}.")

from services.project_service import MOCK_DB

async def project_storage_handler(project_id: str, project_data: dict):
    """
    Persistence Handler: 負責將資料寫入資料庫
    """
    print(f"[Persistence Handler] Writing project {project_id} to DB...")
    # 模擬寫入資料庫延遲
    await asyncio.sleep(0.5)
    
    # 寫入 DB (這裡引用 ProjectService 的 MOCK_DB)
    MOCK_DB[project_id] = project_data
    
    print(f"[Persistence Handler] Project {project_id} saved to DB.")
