# ============================================================
# TrustCase API - 結構化錯誤類別
# 對應: TrustCase_API_Specification.md §5 錯誤處理
# ============================================================

from fastapi import HTTPException
from typing import Optional


class ApiError(HTTPException):
    """Base API error with structured response"""

    def __init__(
        self,
        status_code: int,
        error_type: str,
        code: str,
        message: str,
        param: Optional[str] = None,
    ):
        self.error_type = error_type
        self.code = code
        self.param = param
        detail = {
            "type": error_type,
            "code": code,
            "message": message,
        }
        if param:
            detail["param"] = param
        super().__init__(status_code=status_code, detail=detail)


# ── 400 Bad Request ──────────────────────────────────────────

class ValidationError(ApiError):
    def __init__(self, message: str, param: Optional[str] = None):
        super().__init__(400, "invalid_request_error", "parameter_invalid", message, param)


class MissingParameterError(ApiError):
    def __init__(self, param: str):
        super().__init__(400, "invalid_request_error", "parameter_missing", f"Missing required parameter: {param}", param)


# ── 401 Unauthorized ─────────────────────────────────────────

class AuthenticationError(ApiError):
    def __init__(self, message: str = "Authentication required"):
        super().__init__(401, "authentication_error", "authentication_failed", message)


# ── 403 Forbidden ────────────────────────────────────────────

class ForbiddenError(ApiError):
    def __init__(self, message: str = "Permission denied"):
        super().__init__(403, "authorization_error", "permission_denied", message)


# ── 404 Not Found ────────────────────────────────────────────

class NotFoundError(ApiError):
    def __init__(self, resource: str = "Resource"):
        super().__init__(404, "not_found_error", "resource_not_found", f"{resource} not found")


# ── 409 Conflict ─────────────────────────────────────────────

class StateConflictError(ApiError):
    def __init__(self, message: str):
        super().__init__(409, "conflict_error", "state_conflict", message)


# ── 422 Business Rule ────────────────────────────────────────

class BusinessRuleError(ApiError):
    def __init__(self, code: str, message: str):
        super().__init__(422, "invalid_request_error", code, message)


# ── 429 Rate Limit ───────────────────────────────────────────

class RateLimitError(ApiError):
    def __init__(self):
        super().__init__(429, "rate_limit_error", "rate_limit_exceeded", "Too many requests.")
