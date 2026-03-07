# -*- coding: utf-8 -*-
import logging
import uvicorn
from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from core.config import settings
from schemas.common import HealthResponse, ErrorResponse, ErrorDetail
from api.v1.router import router as api_v1_router
from core.event_bus import event_bus
from services.handlers import milestone_released_handler

logging.basicConfig(
    level=logging.DEBUG if settings.DEBUG else logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Register event handlers (matches classmate's pattern)
    event_bus.subscribe("milestone_released", milestone_released_handler)
    logger.info("Event handlers registered.")
    logger.info(f"TrustCase API v{settings.APP_VERSION} starting...")
    logger.info("Docs: http://localhost:8000/docs")
    yield
    logger.info("Shutting down...")


app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description="TrustCase API",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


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


@app.exception_handler(Exception)
async def general_exception_handler(request: Request, exc: Exception):
    logger.error(f"Unhandled exception: {type(exc).__name__}: {exc}")
    return JSONResponse(
        status_code=500,
        content={
            "error": {
                "type": "api_error",
                "code": "internal_server_error",
                "message": "Internal server error",
            }
        },
    )


app.include_router(api_v1_router, prefix="/api/v1")


@app.get(
    "/health", response_model=HealthResponse, tags=["System"], summary="Health check"
)
async def health_check():
    return HealthResponse(
        status="ok", version=settings.APP_VERSION, service="trustcase-api"
    )


@app.get("/", tags=["System"])
async def root():
    return {
        "message": f"{settings.APP_NAME} is running",
        "version": settings.APP_VERSION,
        "docs": "/docs",
        "health": "/health",
        "database_connected": bool(settings.SUPABASE_URL),
    }


@app.get("/test-db", tags=["System"])
async def test_connection():
    try:
        from core.db import get_supabase

        supabase = get_supabase()
        response = supabase.table("users").select("*").limit(1).execute()
        return {"status": "connected", "data": response.data}
    except Exception as e:
        return {"status": "failed", "error": str(e)}


if __name__ == "__main__":
    print("--- TrustCase API Starting on http://127.0.0.1:8000 ---")
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)
