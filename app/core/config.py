# ============================================================
# TrustCase API - 環境設定
# Phase 0: In-memory
# Phase 1: Supabase + NewebPay + Clerk
# ============================================================

from pydantic_settings import BaseSettings
from functools import lru_cache


class Settings(BaseSettings):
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


@lru_cache()
def get_settings() -> Settings:
    return Settings()
