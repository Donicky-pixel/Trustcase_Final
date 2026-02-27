"""
TrustCase API 入口點

FastAPI 應用程序的主要配置和啟動文件。
"""
import logging
from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from src.trustcase_api.core.config import settings
from src.trustcase_api.schemas.common import HealthResponse, ErrorResponse, ErrorDetail
from src.trustcase_api.api.v1.router import router as api_v1_router

# ============================================================================
# 日誌配置
# ============================================================================
logging.basicConfig(
    level=logging.DEBUG if settings.DEBUG else logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger(__name__)


# ============================================================================
# 應用程式生命週期管理
# ============================================================================
@asynccontextmanager
async def lifespan(app: FastAPI):
    # 啟動事件
    logger.info(f"🚀 {settings.APP_NAME} v{settings.APP_VERSION} 啟動完成")
    logger.info("📄 API 文檔: http://localhost:8000/docs")
    logger.info(f"DEBUG 模式: {settings.DEBUG}")
    yield
    # 關閉事件
    logger.info("👋 應用程式關閉中...")


# ============================================================================
# FastAPI 應用程式建立
# ============================================================================
app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description="TrustCase API — 綜合使用者管理和業務邏輯服務",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan,
)


# ============================================================================
# CORS 與中介軟體設定
# ============================================================================
origins = settings.get_cors_origins()
logger.info(f"CORS 允許的來源: {origins}")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ============================================================================
# 全域錯誤處理
# ============================================================================
class TrustCaseError(Exception):
    def __init__(self, status_code: int, error_type: str, code: str, message: str, param: str = None):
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
                type=exc.error_type,
                code=exc.code,
                message=exc.message,
                param=exc.param
            )
        ).dict(exclude_none=True)
    )

@app.exception_handler(Exception)
async def general_exception_handler(request: Request, exc: Exception):
    logger.error(f"未處理的例外: {type(exc).__name__}: {exc}")
    # 這裡如果不希望將詳細錯誤噴給前端，建議統一回覆 internal_server_error
    # 為了調試可顯示部分資訊，但正式環境應遮蔽
    return JSONResponse(
        status_code=500,
        content={
            "error": {
                "type": "api_error",
                "code": "internal_server_error",
                "message": "伺服器內部錯誤，請稍後重試"
            }
        }
    )


# ============================================================================
# 路由註冊
# ============================================================================
app.include_router(api_v1_router, prefix="/api/v1")


# ============================================================================
# 系統端點
# ============================================================================
@app.get(
    "/health",
    response_model=HealthResponse,
    tags=["System"],
    summary="健康檢查"
)
async def health_check():
    """
    健康檢查端點，用於確認服務是否正常運行。
    """
    return HealthResponse(
        status="ok",
        version=settings.APP_VERSION,
        service="trustcase-api"
    )

@app.get("/", tags=["System"])
async def root():
    """
    API 根端點
    """
    return {
        "message": f"{settings.APP_NAME} 執行中",
        "version": settings.APP_VERSION,
        "docs": "/docs",
        "health": "/health"
    }

# 資料庫連線測試 (從原 test.py 移植)
@app.get("/test-db", tags=["System"])
async def test_connection():
    """
    資料庫連線測試
    """
    try:
        from src.trustcase_api.core.db import get_supabase
        supabase = get_supabase()
        response = supabase.table("users").select("*").limit(1).execute()
        return {"status": "✅ 連線成功", "data": response.data}
    except Exception as e:
        return {"status": "❌ 連線失敗", "error": str(e)}
