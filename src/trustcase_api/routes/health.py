from fastapi import APIRouter
from ..core.config import get_settings

router = APIRouter(tags=["Health"])


@router.get("/health")
async def health_check():
    settings = get_settings()
    return {
        "status": "ok",
        "version": settings.app_version,
        "services": {
            "database": "ok",
            "newebpay": "ok" if settings.newebpay_merchant_id else "not_configured",
            "openai": "ok" if settings.openai_api_key else "not_configured",
        },
    }


@router.get("/version")
async def version():
    settings = get_settings()
    return {"version": settings.app_version, "phase": 0}
