import asyncio
from models.project_state import ProjectStatus
from core.event_bus import event_bus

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

from core.database import supabase

async def project_storage_handler(project_id: str, project_data: dict):
    """
    Persistence Handler: 負責將專案資料寫入資料庫
    """
    print(f"[Persistence Handler] Writing project {project_id} to DB...")
    
    # Filter out fields that don't exist in the 'projects' table
    # (e.g. milestones, skills, team_roles which are handled separately or just UI helpers)
    valid_columns = {
        "id", "client_id", "freelancer_id", "team_id", "category_id", 
        "title", "description", "project_type", "status", 
        "budget_type", "budget_amount", "hourly_rate", "currency", 
        "accepted_quote_id", "estimated_hours", 
        "total_amount", "escrowed_amount", "released_amount", 
        "is_poc", "poc_parent_project_id", "poc_amount", 
        "template_id", "completion_score", 
        "start_date", "estimated_end_date", "actual_end_date",
        "created_at", "updated_at", "deleted_at"
    }
    
    filtered_data = {k: v for k, v in project_data.items() if k in valid_columns}

    
    # 修正 Enum 值 (假設 DB Enum 為大寫) - User confirmed DB enum is lowercase
    # if "project_type" in filtered_data and filtered_data["project_type"]:
    #     filtered_data["project_type"] = filtered_data["project_type"].upper()
        
    # if "budget_type" in filtered_data and filtered_data["budget_type"]:
    #     filtered_data["budget_type"] = filtered_data["budget_type"].upper()

    # 寫入 DB - 不捕獲異常，讓其傳播
    result = supabase.table("projects").insert(filtered_data).execute()
    print(f"[Persistence Handler] Project {project_id} saved to DB. Result: {result}")
    return result

