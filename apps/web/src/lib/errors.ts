// ============================================================
// TrustCase - 結構化錯誤類別
// 對應文件: TrustCase_API_Specification.md §5 錯誤處理
// ============================================================

export type ErrorType =
  | 'invalid_request_error'
  | 'authentication_error'
  | 'authorization_error'
  | 'not_found_error'
  | 'conflict_error'
  | 'rate_limit_error'
  | 'internal_error';

export type ErrorCode =
  | 'parameter_invalid'
  | 'parameter_missing'
  | 'authentication_failed'
  | 'token_expired'
  | 'permission_denied'
  | 'resource_not_found'
  | 'state_conflict'
  | 'contract_not_signed'
  | 'milestone_not_funded'
  | 'duplicate_entry'
  | 'rate_limit_exceeded'
  | 'webhook_signature_invalid'
  | 'ai_service_unavailable'
  | 'stripe_error'
  | 'business_rule_violation'
  | 'file_too_large'
  | 'unsupported_file_type'
  | 'internal_error';

export class ApiError extends Error {
  public readonly type: ErrorType;
  public readonly code: ErrorCode;
  public readonly statusCode: number;
  public readonly param?: string;

  constructor(opts: {
    type: ErrorType;
    code: ErrorCode;
    message: string;
    statusCode: number;
    param?: string;
  }) {
    super(opts.message);
    this.name = 'ApiError';
    this.type = opts.type;
    this.code = opts.code;
    this.statusCode = opts.statusCode;
    this.param = opts.param;
  }
}

// ── 400 Bad Request ─────────────────────────────────────────
export class ValidationError extends ApiError {
  constructor(message: string, param?: string) {
    super({ type: 'invalid_request_error', code: 'parameter_invalid', message, statusCode: 400, param });
    this.name = 'ValidationError';
  }
}

export class MissingParameterError extends ApiError {
  constructor(param: string) {
    super({ type: 'invalid_request_error', code: 'parameter_missing', message: `Missing required parameter: ${param}`, statusCode: 400, param });
    this.name = 'MissingParameterError';
  }
}

// ── 401 Unauthorized ────────────────────────────────────────
export class AuthenticationError extends ApiError {
  constructor(message = 'Authentication required') {
    super({ type: 'authentication_error', code: 'authentication_failed', message, statusCode: 401 });
    this.name = 'AuthenticationError';
  }
}

// ── 403 Forbidden ───────────────────────────────────────────
export class ForbiddenError extends ApiError {
  constructor(message = 'Permission denied') {
    super({ type: 'authorization_error', code: 'permission_denied', message, statusCode: 403 });
    this.name = 'ForbiddenError';
  }
}

// ── 404 Not Found ───────────────────────────────────────────
export class NotFoundError extends ApiError {
  constructor(resource = 'Resource') {
    super({ type: 'not_found_error', code: 'resource_not_found', message: `${resource} not found`, statusCode: 404 });
    this.name = 'NotFoundError';
  }
}

// ── 409 Conflict ────────────────────────────────────────────
export class StateConflictError extends ApiError {
  constructor(message: string) {
    super({ type: 'conflict_error', code: 'state_conflict', message, statusCode: 409 });
    this.name = 'StateConflictError';
  }
}

// ── 422 Business Rule ───────────────────────────────────────
export class BusinessRuleError extends ApiError {
  constructor(code: ErrorCode, message: string) {
    super({ type: 'invalid_request_error', code, message, statusCode: 422 });
    this.name = 'BusinessRuleError';
  }
}

// ── 429 Rate Limit ──────────────────────────────────────────
export class RateLimitError extends ApiError {
  constructor() {
    super({ type: 'rate_limit_error', code: 'rate_limit_exceeded', message: 'Too many requests.', statusCode: 429 });
    this.name = 'RateLimitError';
  }
}
