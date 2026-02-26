# ============================================================
# TrustCase API - FastAPI 入口點
# ============================================================

from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware

from .core.config import get_settings
from .core.errors import ApiError
from .routes import health, projects, milestones, specs, contracts, intake, webhooks

settings = get_settings()

app = FastAPI(
    title=settings.app_name,
    version=settings.app_version,
    docs_url="/api/docs",
    openapi_url="/api/openapi.json",
)

# ── CORS ─────────────────────────────────────────────────────

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Phase 1: 限定 domain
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

app.include_router(health.router,      prefix="/api/v1")
app.include_router(projects.router,    prefix="/api/v1")
app.include_router(milestones.router,  prefix="/api/v1")
app.include_router(specs.router,       prefix="/api/v1")
app.include_router(contracts.router,   prefix="/api/v1")
app.include_router(intake.router,      prefix="/api/v1")
app.include_router(webhooks.router,    prefix="/api/v1")
