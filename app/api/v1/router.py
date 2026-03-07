from fastapi import APIRouter

from .webhooks import api_router_webhooks as webhooks_router
from .users import api_router_users as users_router
from .skills import router as skills_router
from .skills_list import router as skills_list_router
from .portfolio import router as portfolio_router
from .settings import router as settings_router
from .talents import router as talents_router
from .milestones import router as milestones_router
from .upload import router as upload_router
from .community import router as community_router

router = APIRouter()

router.include_router(
    webhooks_router,
    prefix="/webhooks",
    tags=["Webhooks"]
)

router.include_router(
    users_router,
    prefix="/users",
    tags=["使用者管理 (Users)"]
)

router.include_router(
    skills_router,
    prefix="/user_skills",
    tags=["技能管理 (Skills)"]
)

router.include_router(
    portfolio_router,
    prefix="/user_portfolio_items",
    tags=["作品集管理 (Portfolio)"]
)

router.include_router(
    settings_router,
    prefix="/settings",
    tags=["各項設定 (Settings)"]
)



router.include_router(
    skills_list_router, 
    prefix="/skills", 
    tags=["技能清單"])

router.include_router(
    talents_router,
    prefix="/talents",
    tags=["人才庫 (talents)"]
)



# 加在最後面
router.include_router(
    milestones_router,
    prefix="/milestones",
    tags=["里程碑 (Milestones)"]
)


# 大頭貼上傳路徑
router.include_router(
    upload_router,
    prefix="/upload",
    tags=["檔案上傳 (Upload)"]
)

# 社群資源路徑
router.include_router(
    community_router,
    prefix="/community",
    tags=["社群資源 (Community)"]
)