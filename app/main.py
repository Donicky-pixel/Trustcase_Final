# ============================================================
# TrustCase API - FastAPI 入口點
#
# 所有 router 統一由 api/v1/router.py 管理
# main.py 只負責 app 設定、middleware、error handler
# ============================================================

import os
import logging
import uvicorn
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

from schemas.common import ErrorDetail, ErrorResponse, HealthResponse
from core.config import get_settings
from core.event_bus import event_bus
from core.errors import ApiError
from services.handlers import project_storage_handler, milestone_released_handler
from api.v1.router import router as api_v1_router

load_dotenv()
settings = get_settings()

logging.basicConfig(
    level=logging.DEBUG if settings.debug else logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    event_bus.subscribe("project_created", project_storage_handler)
    event_bus.subscribe("milestone_released", milestone_released_handler)
    logger.info("✅ Event handlers registered.")
    yield
    logger.info("Shutting down...")


app = FastAPI(
    title="TrustCase Freelance Platform API",
    version="0.3.0",
    description="TrustCase API — AI 驅動的軟體交付託管平台",
    docs_url="/api/docs",
    redoc_url="/redoc",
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

# ── Error handlers ───────────────────────────────────────────


class TrustCaseError(Exception):
    def __init__(
        self,
        status_code: int,
        error_type: str,
        code: str,
        message: str,
        param: str = None,
    ):
        self.status_code = status_code
        self.error_type = error_type
        self.code = code
        self.message = message
        self.param = param


@app.exception_handler(TrustCaseError)
async def trustcase_error_handler(request: Request, exc: TrustCaseError):
    return JSONResponse(
        status_code=exc.status_code,
        content=ErrorResponse(
            error=ErrorDetail(
                type=exc.error_type, code=exc.code, message=exc.message, param=exc.param
            )
        ).dict(exclude_none=True),
    )


@app.exception_handler(ApiError)
async def api_error_handler(request: Request, exc: ApiError):
    return JSONResponse(
        status_code=exc.status_code,
        content={"error": exc.detail},
    )


@app.exception_handler(Exception)
async def general_exception_handler(request: Request, exc: Exception):
    logger.error(f"Unhandled: {type(exc).__name__}: {exc}")
    origin = request.headers.get("origin", "*")
    return JSONResponse(
        status_code=500,
        content={
            "error": {
                "type": "api_error",
                "code": "internal_server_error",
                "message": "Internal server error",
            }
        },
        headers={
            "Access-Control-Allow-Origin": origin,
            "Access-Control-Allow-Credentials": "true",
        },
    )


# ── 唯一的 Router include ───────────────────────────────────

app.include_router(api_v1_router, prefix="/api/v1")


@app.get(
    "/health", response_model=HealthResponse, tags=["System"], summary="Health check"
)
async def health_check():
    return HealthResponse(
        status="ok", version=settings.APP_VERSION, service="trustcase-api"
    )


# ── Root endpoints ───────────────────────────────────────────


@app.get("/", tags=["System"])
async def root():
    return {
        "message": "TrustCase API Server is running",
        "version": "0.3.0",
        "docs": "/api/docs",
        "database_connected": bool(os.getenv("SUPABASE_URL")),
    }


@app.get("/test-db", tags=["System"])
async def test_connection():
    try:
        from core.database import get_supabase

        sb = get_supabase()
        response = sb.table("users").select("*").limit(1).execute()
        return {"status": "connected", "data": response.data}
    except Exception as e:
        return {"status": "failed", "error": str(e)}


if __name__ == "__main__":
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True, log_level="info")
