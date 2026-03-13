# ============================================================
# TrustCase API - Router Hub (所有 API 路由集中管理)
#
# 子平: 使用者/技能/作品集/設定/人才庫/社群/上傳/專案/報價/Webhook
# bai0821: AI規格/合約/里程碑/金流/託管/交付/檔案/藍新Webhook
# ============================================================

from fastapi import APIRouter

# ── 子平的 sub-routers (相對路徑，需要 prefix) ──────────────
from .skills import router as skills_router
from .skills_list import router as skills_list_router
from .portfolio import router as portfolio_router
from .settings import router as settings_router
from .talents import router as talents_router
from .upload import router as upload_router
from .community import router as community_router

# ── 子平的 main routers (完整路徑，不需要 prefix) ───────────
from .projects import api_router_projects
from .quotes import api_router_quotes
from .users import api_router_users
from .webhooks import api_router_webhooks

# ── bai0821 的 routers (完整路徑，不需要 prefix) ────────────
from .health import router as health_router
from .specs import router as specs_router
from .contracts import router as contracts_router
from .intake import router as intake_router
from .milestones import router as milestones_router
from .escrow import router as escrow_router
from .deliverables import router as deliverables_router
from .files import router as files_router
from .webhooks_payment import router as webhooks_payment_router
from .finance import router as finance_router
from .dashboard import router as dashboard_router
from .messages import router as messages_router
from .api import router as ml_router

# ── Hub ──────────────────────────────────────────────────────

router = APIRouter()

# ── 系統 ─────────────────────────────────────────────────────
router.include_router(health_router, tags=["Health"])

# ── 子平: 有 prefix 的 sub-routers ──────────────────────────
router.include_router(api_router_users, prefix="/users", tags=["使用者管理"])
router.include_router(skills_router, prefix="/user_skills", tags=["技能管理"])
router.include_router(skills_list_router, prefix="/skills", tags=["技能清單"])
router.include_router(portfolio_router, prefix="/user_portfolio_items", tags=["作品集管理"])
router.include_router(settings_router, prefix="/settings", tags=["各項設定"])
router.include_router(talents_router, prefix="/talents", tags=["人才庫"])
router.include_router(upload_router, prefix="/upload", tags=["檔案上傳"])
router.include_router(community_router, prefix="/community", tags=["社群資源"])

# ── 子平: 無 prefix 的 main routers ─────────────────────────
router.include_router(api_router_projects, tags=["專案管理"])
router.include_router(api_router_quotes, tags=["報價系統"])
router.include_router(api_router_webhooks, tags=["Clerk Webhooks"])

# ── bai0821: 無 prefix ──────────────────────────────────────
router.include_router(specs_router, tags=["AI 規格生成"])
router.include_router(contracts_router, tags=["合約管理"])
router.include_router(intake_router, tags=["AI 需求分析"])
router.include_router(milestones_router, tags=["里程碑"])
router.include_router(escrow_router, tags=["資金託管"])
router.include_router(deliverables_router, tags=["交付物"])
router.include_router(files_router, tags=["檔案管理"])
router.include_router(webhooks_payment_router, tags=["藍新金流 Webhook"])
router.include_router(finance_router, tags=["金流總覽"])
router.include_router(dashboard_router, tags=["Dashboard"])
router.include_router(messages_router, tags=["專案討論區"])
router.include_router(ml_router, tags=["ML 定價模型"])
