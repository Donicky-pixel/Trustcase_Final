from pydantic import BaseModel
from typing import Optional

class ErrorDetail(BaseModel):
    """
    TrustCase 標準錯誤格式。
    """
    type: str           # "invalid_request_error" | "api_error"
    code: str           # "parameter_invalid" | "internal_error" 等
    message: str        # 人類可讀的錯誤訊息
    param: Optional[str] = None  # 哪個欄位有問題

class ErrorResponse(BaseModel):
    """包裝 ErrorDetail 的外層"""
    error: ErrorDetail

class HealthResponse(BaseModel):
    """健康檢查回應"""
    status: str
    version: str
    service: str
