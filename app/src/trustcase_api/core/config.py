from pydantic_settings import BaseSettings
from typing import List

class Settings(BaseSettings):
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
        return [origin.strip() for origin in self.CORS_ORIGINS.split(",") if origin.strip()]

    class Config:
        env_file = ".env"
        case_sensitive = True
        extra="ignore"
settings = Settings()
