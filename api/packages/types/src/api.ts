// ============================================================
// TrustCase - API 共用類型定義
// 對應文件: TrustCase_API_Specification.md §5 錯誤處理
// ============================================================

/**
 * 標準 API 成功回應包裝器
 */
export interface ApiResponse<T = unknown> {
  data: T;
  meta?: Record<string, unknown>;
}

/**
 * 分頁回應 (Cursor-based)
 * 對應 API Spec §4.1
 */
export interface PaginatedResponse<T = unknown> {
  data: T[];
  pagination: {
    has_more: boolean;
    next_cursor: string | null;
    total_count?: number;
  };
}

/**
 * 標準錯誤回應格式
 * 對應 API Spec §5.1
 */
export interface ApiErrorResponse {
  error: {
    type: ErrorType;
    code: ErrorCode;
    message: string;
    param?: string;
    request_id: string;
  };
}

export type ErrorType =
  | 'invalid_request_error'
  | 'authentication_error'
  | 'authorization_error'
  | 'not_found_error'
  | 'conflict_error'
  | 'rate_limit_error'
  | 'server_error';

/**
 * 錯誤碼字典
 * 對應 API Spec §5.3
 */
export type ErrorCode =
  | 'resource_not_found'
  | 'parameter_invalid'
  | 'parameter_missing'
  | 'authentication_failed'
  | 'permission_denied'
  | 'state_conflict'
  | 'milestone_not_funded'
  | 'insufficient_balance'
  | 'contract_not_signed'
  | 'rate_limit_exceeded'
  | 'webhook_signature_invalid'
  | 'stripe_error'
  | 'ai_service_unavailable'
  | 'file_too_large'
  | 'file_type_not_allowed'
  | 'email_already_exists'
  | 'invalid_credentials'
  | 'token_expired'
  | 'token_revoked'
  | 'invalid_refresh_token'
  | 'freelancer_stripe_not_setup'
  | 'linkedin_not_verified'
  | 'profile_incomplete'
  | 'role_already_assigned'
  | 'internal_error';

/**
 * Health Check 回應
 * 對應 API Spec §1.3 快速入門
 */
export interface HealthCheckResponse {
  status: 'ok' | 'degraded' | 'down';
  version: string;
  timestamp: string;
  services?: Record<string, ServiceHealth>;
}

export interface ServiceHealth {
  status: 'ok' | 'degraded' | 'down';
  latency_ms?: number;
  message?: string;
}

/**
 * Version 回應
 */
export interface VersionResponse {
  version: string;
  build: string;
  environment: string;
  node_version: string;
  timestamp: string;
}

/**
 * 檔案上傳 - Presigned URL 請求
 */
export interface FileUploadRequest {
  file_name: string;
  file_type: string;
  file_size: number;
  context: FileUploadContext;
  context_id?: string;
}

export type FileUploadContext =
  | 'deliverable'
  | 'avatar'
  | 'kyc'
  | 'evidence'
  | 'attachment';

/**
 * 檔案上傳 - Presigned URL 回應
 */
export interface FileUploadResponse {
  upload_url: string;
  file_key: string;
  expires_at: string;
  max_size_bytes: number;
  allowed_types: string[];
}

// ── Auth Types ──────────────────────────────────────────────
// 對應 API Spec §3, §8.5

export type UserRole = 'client' | 'freelancer' | 'admin';

export interface UserPublicResponse {
  id: string;
  email: string;
  role: UserRole | null;
  display_name: string | null;
  avatar_url: string | null;
  bio: string | null;
  linkedin_url: string | null;
  linkedin_verified: boolean;
  github_url: string | null;
  github_linked: boolean;
  portfolio_url: string | null;
  kyc_status: 'none' | 'pending' | 'approved' | 'rejected';
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface SelectRoleRequest {
  role: 'client' | 'freelancer';
}

export interface UpdateProfileRequest {
  display_name?: string;
  bio?: string;
  portfolio_url?: string;
}

export interface OAuthVerifyRequest {
  linkedin_url?: string;
  github_url?: string;
}

export interface OAuthVerifyResponse {
  provider: 'linkedin' | 'github';
  verified: boolean;
  url: string;
  user: UserPublicResponse;
}
