# ============================================================
# TrustCase API - 環境設定
# ============================================================

from pydantic_settings import BaseSettings
from functools import lru_cache
from typing import List, Optional


class Settings(BaseSettings):

    # ── App ──────────────────────────────────────────────────
    APP_NAME: str = "TrustCase API"
    APP_VERSION: str = "0.3.0"
    DEBUG: bool = False
    app_name: str = "TrustCase API"
    app_version: str = "0.3.0"
    debug: bool = True

    # ── Auth (Clerk) ─────────────────────────────────────────
    CLERK_ISSUER_URL: Optional[str] = None
    CLERK_WEBHOOK_SECRET: str = ""
    clerk_secret_key: str = ""
    clerk_publishable_key: str = ""

    # ── Database (Supabase) ──────────────────────────────────
    SUPABASE_URL: str = ""
    SUPABASE_KEY: str = ""
    SUPABASE_SERVICE_KEY: str = ""
    database_url: str = ""
    supabase_url: str = ""
    supabase_anon_key: str = ""

    # ── Frontend (Vite env vars) ─────────────────────────────
    VITE_SUPABASE_PROJECT_ID: Optional[str] = None
    VITE_SUPABASE_PUBLISHABLE_KEY: Optional[str] = None
    VITE_SUPABASE_URL: Optional[str] = None
    VITE_CLERK_PUBLISHABLE_KEY: Optional[str] = None

    # ── CORS ─────────────────────────────────────────────────
    CORS_ORIGINS: str = "http://localhost:3000,http://localhost:13000"

    def get_cors_origins(self) -> List[str]:
        return [o.strip() for o in self.CORS_ORIGINS.split(",") if o.strip()]

    # ── AWS S3 ───────────────────────────────────────────────
    AWS_ACCESS_KEY_ID: str = ""
    AWS_SECRET_ACCESS_KEY: str = ""
    AWS_REGION: str = "ap-east-2"
    S3_BUCKET_NAME: str = "trustcase"
    s3_bucket: str = ""
    s3_region: str = "ap-northeast-1"
    s3_access_key: str = ""
    s3_secret_key: str = ""

    # ── NewebPay (藍新金流) ──────────────────────────────────
    newebpay_merchant_id: str = ""
    newebpay_hash_key: str = ""
    newebpay_hash_iv: str = ""
    newebpay_api_url: str = "https://ccore.newebpay.com"
    newebpay_notify_url: str = ""
    newebpay_return_url: str = ""

    # ── OpenAI ───────────────────────────────────────────────
    openai_api_key: str = ""
    openai_model: str = "gpt-4o"

    # ── Supabase Storage ─────────────────────────────────────
    supabase_storage_bucket: str = "deliverables"

    # ── Frontend URL ─────────────────────────────────────────
    FRONTEND_URL: str = "http://localhost:3000"

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"
        case_sensitive = False
        extra = "ignore"


settings = Settings()


@lru_cache()
def get_settings() -> Settings:
    return Settings()
