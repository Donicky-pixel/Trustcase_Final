# ============================================================
# TrustCase API - Authentication (Clerk JWT)
#
# 正式啟動: 必須設定 CLERK_ISSUER_URL
# 測試模式: TESTING=1 時走 Mock
#
# 提供:
#   verify_clerk_token  — 子平的 deps.py 使用
#   AuthContext          — bai0821 的 route 使用
#   get_current_user     — bai0821 的 FastAPI Depends
# ============================================================

import os
import logging
from dataclasses import dataclass, field
from fastapi import HTTPException, Security
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv

load_dotenv()
logger = logging.getLogger(__name__)

security = HTTPBearer(auto_error=False)

CLERK_ISSUER_URL = os.environ.get("CLERK_ISSUER_URL")
_TESTING = os.environ.get("TESTING") or os.environ.get("PYTEST_CURRENT_TEST")

_jwk_client = None

if CLERK_ISSUER_URL:
    try:
        import jwt
        from jwt import PyJWKClient

        jwks_url = f"{CLERK_ISSUER_URL.rstrip('/')}/.well-known/jwks.json"
        _jwk_client = PyJWKClient(jwks_url)
        logger.info(f"✅ Clerk JWT 驗證已啟用 (issuer: {CLERK_ISSUER_URL})")
    except Exception as e:
        if not _TESTING:
            raise RuntimeError(f"❌ Clerk JWT 初始化失敗: {e}")
        logger.warning(f"⚠️ Clerk JWT 初始化失敗: {e}，測試模式繼續")
elif not _TESTING:
    raise ValueError(
        "❌ CLERK_ISSUER_URL 未設定！請在 .env 中加入:\n"
        "CLERK_ISSUER_URL=https://your-project.clerk.accounts.dev"
    )
else:
    logger.warning("⚠️ 測試模式，Auth 使用 Mock")


# ── AuthContext (bai0821 routes 使用) ────────────────────────


@dataclass
class AuthContext:
    """認證上下文，提供 user_id 給 route handler"""

    user_id: str
    email: str = ""
    identity_type: str = "CLIENT"
    raw_payload: dict = field(default_factory=dict)


# ── verify_clerk_token (子平的 deps.py 使用) ────────────────


def verify_clerk_token(
    credentials: HTTPAuthorizationCredentials = Security(security),
) -> dict:
    """驗證 Clerk JWT，回傳 decoded payload"""
    # 測試模式
    if not _jwk_client:
        if credentials and credentials.credentials:
            return {
                "sub": f"mock_{credentials.credentials[:8]}",
                "email": "mock@test.com",
            }
        return {"sub": "mock_user_dev", "email": "dev@test.com"}

    # 正式驗證
    if not credentials:
        raise HTTPException(status_code=401, detail="Missing authorization token")

    token = credentials.credentials
    try:
        import jwt as pyjwt

        unverified_header = pyjwt.get_unverified_header(token)
        signing_key = _jwk_client.get_signing_key(unverified_header["kid"])

        payload = pyjwt.decode(
            token,
            signing_key.key,
            algorithms=["RS256"],
            options={"verify_aud": False},
            leeway=60,
        )
        return payload

    except Exception as e:
        logger.error(f"AUTH ERROR: {type(e).__name__}: {e}")
        raise HTTPException(status_code=401, detail=f"Unauthorized: {e}")


# ── get_current_user (bai0821 routes 使用) ──────────────────


def get_current_user(
    credentials: HTTPAuthorizationCredentials = Security(security),
) -> AuthContext:
    """
    FastAPI Depends — 回傳 AuthContext (輕量版，不查 DB)
    子平的 deps.py 裡的 get_current_user 回傳 dict (走 Supabase 查 users 表)
    兩者 import path 不同，不衝突
    """
    payload = verify_clerk_token(credentials)

    return AuthContext(
        user_id=payload.get("sub", "unknown"),
        email=payload.get("email", ""),
        raw_payload=payload,
    )
