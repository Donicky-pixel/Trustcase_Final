from fastapi import APIRouter
from core.config import get_settings
from core.database import is_connected as db_connected

router = APIRouter(tags=["Health"])


@router.get("/health")
async def health_check():
    settings = get_settings()
    return {
        "status": "ok",
        "version": settings.app_version,
        "services": {
            "database": "connected" if db_connected() else "in_memory",
            "newebpay": "ok" if settings.newebpay_merchant_id else "not_configured",
            "openai": "ok" if settings.openai_api_key else "not_configured (using mock)",
        },
    }


@router.get("/version")
async def version():
    settings = get_settings()
    return {"version": settings.app_version, "database": db_connected()}
