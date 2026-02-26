# ============================================================
# TrustCase API - 認證中介層
# Phase 0: Mock auth (header-based)
# Phase 1: Clerk JWT verification
# ============================================================

from fastapi import Request, Depends
from typing import Optional
from .errors import AuthenticationError


class AuthContext:
    def __init__(self, user_id: str, email: Optional[str] = None):
        self.user_id = user_id
        self.email = email


async def get_current_user(request: Request) -> AuthContext:
    """
    Phase 0: 從 header 取得 user_id (開發用)
    Phase 1: 驗證 Clerk JWT token

    Headers:
      Authorization: Bearer <clerk_jwt>
      X-Test-User-Id: <user_id>  (Phase 0 only)
    """
    # Phase 0: Accept test user header
    test_user = request.headers.get("X-Test-User-Id")
    if test_user:
        return AuthContext(user_id=test_user)

    # Phase 1: Verify Clerk JWT
    auth_header = request.headers.get("Authorization")
    if not auth_header or not auth_header.startswith("Bearer "):
        raise AuthenticationError()

    token = auth_header.split(" ", 1)[1]
    if not token:
        raise AuthenticationError("Invalid token")

    # Phase 0: Mock — treat token as user_id
    # Phase 1: clerk.verify_token(token) → user_id
    return AuthContext(user_id=token)


async def get_optional_user(request: Request) -> Optional[AuthContext]:
    """不強制認證"""
    try:
        return await get_current_user(request)
    except AuthenticationError:
        return None
