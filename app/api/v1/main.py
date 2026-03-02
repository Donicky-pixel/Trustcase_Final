# ============================================================
# TrustCase API - FastAPI 入口點 (Unified)
#
# 整合子平基礎建設 + bai0821 模組
# ============================================================

from contextlib import asynccontextmanager
import os
import uvicorn
from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

# ── 子平的基礎建設 ──────────────────────────────────────────
from core.event_bus import event_bus
from services.handlers import project_storage_handler

# ── 子平的 Routes ───────────────────────────────────────────
from api.v1.projects import api_router_projects
from api.v1.webhooks import api_router_webhooks as clerk_webhooks
from api.v1.users import api_router_users
from api.v1.quotes import api_router_quotes

# ── bai0821 的 Routes ──────────────────────────────────────
from api.v1 import (
    health,
    milestones,
    specs,
    contracts,
    intake,
    escrow,
    deliverables,
    files,
    webhooks_payment,
)

# ── Error handling ──────────────────────────────────────────
from core.errors import ApiError

load_dotenv()
SUPABASE_URL = os.getenv("SUPABASE_URL")


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    event_bus.subscribe("project_created", project_storage_handler)
    print("✅ Event handlers registered.")
    yield
    # Shutdown


app = FastAPI(
    title="TrustCase Freelance Platform API",
    version="0.3.0",
    docs_url="/api/docs",
    openapi_url="/api/openapi.json",
    lifespan=lifespan,
)

# ── CORS ─────────────────────────────────────────────────────

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ── Error handler ────────────────────────────────────────────

@app.exception_handler(ApiError)
async def api_error_handler(request: Request, exc: ApiError):
    return JSONResponse(
        status_code=exc.status_code,
        content={"error": exc.detail},
    )


# ── Routers ──────────────────────────────────────────────────

# 基礎
app.include_router(health.router,         prefix="/api/v1")

# 子平: Projects + Users + Clerk Webhooks
app.include_router(api_router_projects,   prefix="/api/v1")
app.include_router(api_router_users,      prefix="/api/v1/users", tags=["Users"])
app.include_router(clerk_webhooks,        prefix="/api/v1")
app.include_router(api_router_quotes,     prefix="/api/v1", tags=["Quotes"])

# bai0821: AI + 合約 + 規格 + 里程碑 + 金流
app.include_router(intake.router,         prefix="/api/v1")
app.include_router(specs.router,          prefix="/api/v1")
app.include_router(contracts.router,      prefix="/api/v1")
app.include_router(milestones.router,     prefix="/api/v1")
app.include_router(escrow.router,         prefix="/api/v1")
app.include_router(deliverables.router,   prefix="/api/v1")
app.include_router(files.router,          prefix="/api/v1")
app.include_router(webhooks_payment.router, prefix="/api/v1")


@app.get("/")
async def root():
    return {
        "message": "TrustCase API Server is running",
        "version": "0.3.0",
        "database_connected": SUPABASE_URL is not None,
    }


if __name__ == "__main__":
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)
