# ============================================================
# TrustCase API - 環境設定
# Phase 0: In-memory
# Phase 1: Supabase + NewebPay + Clerk
# ============================================================

from pydantic_settings import BaseSettings
from functools import lru_cache
from typing import List


class Settings(BaseSettings):

    # 0305新增
    VITE_SUPABASE_PROJECT_ID: str = None
    VITE_SUPABASE_PUBLISHABLE_KEY: str = None
    VITE_SUPABASE_URL: str = None
    VITE_CLERK_PUBLISHABLE_KEY: str = None
    # VITE_API_URL: str = None
    CLERK_ISSUER_URL: str = None

    # App Settings
    APP_NAME: str = "TrustCase API"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = False
    # Supabase Settings
    SUPABASE_URL: str
    SUPABASE_KEY: str
    # Clerk Webhook Secret
    CLERK_WEBHOOK_SECRET: str
    # CORS Settings
    CORS_ORIGINS: str = "http://localhost:3000,http://localhost:13000"
    # AWS S3 Settings
    AWS_ACCESS_KEY_ID: str = ""
    AWS_SECRET_ACCESS_KEY: str = ""
    AWS_REGION: str = "ap-east-2"
    S3_BUCKET_NAME: str = "trustcase"

    def get_cors_origins(self) -> List[str]:
        return [
            origin.strip() for origin in self.CORS_ORIGINS.split(",") if origin.strip()
        ]

    class Config:
        env_file = ".env"
        case_sensitive = True
        extra = "ignore"

    # App
    app_name: str = "TrustCase API"
    app_version: str = "0.1.0"
    debug: bool = True

    # Auth (Clerk)
    clerk_secret_key: str = ""
    clerk_publishable_key: str = ""

    # Database (Supabase)
    database_url: str = ""
    supabase_url: str = ""
    supabase_anon_key: str = ""

    # NewebPay (藍新金流)
    newebpay_merchant_id: str = ""
    newebpay_hash_key: str = ""
    newebpay_hash_iv: str = ""
    newebpay_api_url: str = "https://ccore.newebpay.com"  # 測試環境
    newebpay_notify_url: str = ""
    newebpay_return_url: str = ""

    # OpenAI
    openai_api_key: str = ""
    openai_model: str = "gpt-4o"

    # S3 / Storage
    s3_bucket: str = ""
    s3_region: str = "ap-northeast-1"
    s3_access_key: str = ""
    s3_secret_key: str = ""

    # Supabase Storage (替代 S3)
    supabase_storage_bucket: str = "deliverables"

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"


settings = Settings()


@lru_cache()
def get_settings() -> Settings:
    return Settings()
