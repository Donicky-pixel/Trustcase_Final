# -*- coding: utf-8 -*-
"""
Event Handlers (matches classmate's services.handlers pattern).
All event handler functions are registered in main.py lifespan.
"""
import logging
from supabase import Client
from core.database import get_supabase

logger = logging.getLogger(__name__)


async def milestone_released_handler(payload: dict) -> None:
    """
    Triggered when a milestone status changes to 'accepted' or 'released'.
    Updates the freelancer's stats.
    """
    freelancer_id = payload.get("freelancer_id")
    if not freelancer_id:
        logger.warning("[Handler] milestone_released_handler: missing freelancer_id")
        return

    try:
        from api.v1.utils_freelancer_stats import update_freelancer_stats

        supabase: Client = get_supabase()
        await update_freelancer_stats(supabase, freelancer_id)
        logger.info(f"[Handler] Updated stats for freelancer {freelancer_id}")
    except Exception as e:
        logger.error(f"[Handler] Failed to update stats for {freelancer_id}: {e}")


# Notification Handler
# async def notification_handler(project_id: str, old_status: ProjectStatus, new_status: ProjectStatus):
#     """
#     監聽專案狀態變更，發送通知
#     這裡只關注 OPEN -> IN_PROGRESS，發送通知給案主
#     """
#     if old_status == ProjectStatus.OPEN and new_status == ProjectStatus.IN_PROGRESS:
#         print(f"[Notification Service] Sending email to client for project {project_id}: Your project has been accepted!")
#         # 模擬非同步 I/O
#         await asyncio.sleep(0.5)
#         print(f"[Notification Service] Email sent for project {project_id}.")

# # Audit Handler
# async def audit_handler(project_id: str, old_status: ProjectStatus, new_status: ProjectStatus):
#     """
#     監聽所有狀態變更，寫入 audit log
#     """
#     print(f"[Audit Service] Logging state change for project {project_id}: {old_status} -> {new_status}")
#     # 模擬資料庫寫入
#     await asyncio.sleep(0.1)
#     print(f"[Audit Service] Log saved for project {project_id}.")

# async def payment_handler(project_id: str, old_status: ProjectStatus, new_status: ProjectStatus):
#     """
#     監聽 IN_PROGRESS -> COMPLETED，觸發撥款
#     """
#     if old_status == ProjectStatus.IN_PROGRESS and new_status == ProjectStatus.COMPLETED:
#         print(f"[Payment Service] Releasing funds for project {project_id}.")
#         await asyncio.sleep(1.0)
#         print(f"[Payment Service] Funds released for project {project_id}.")


async def project_storage_handler(project_id: str, project_data: dict):
    """
    Persistence Handler: (已改為純紀錄) 專案資料已在 Service 層寫入資料庫
    """
    print(f"[Persistence Handler] Received project_created event for {project_id}.")
    return True
