// ============================================================
// TrustCase - 結構化錯誤類別
// 對應文件: TrustCase_API_Specification.md §5 錯誤處理
// ============================================================

import type { ErrorType, ErrorCode } from '@trustcase/types';

/**
 * API 基礎錯誤
 * 所有業務錯誤都從此類繼承，可被 apiHandler 統一攔截轉換為 JSON 回應
 */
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
    super({
      type: 'invalid_request_error',
      code: 'parameter_invalid',
      message,
      statusCode: 400,
      param,
    });
    this.name = 'ValidationError';
  }
}

export class MissingParameterError extends ApiError {
  constructor(param: string) {
    super({
      type: 'invalid_request_error',
      code: 'parameter_missing',
      message: `Missing required parameter: ${param}`,
      statusCode: 400,
      param,
    });
    this.name = 'MissingParameterError';
  }
}

// ── 401 Unauthorized ────────────────────────────────────────
export class AuthenticationError extends ApiError {
  constructor(message = 'Authentication required') {
    super({
      type: 'authentication_error',
      code: 'authentication_failed',
      message,
      statusCode: 401,
    });
    this.name = 'AuthenticationError';
  }
}

// ── 403 Forbidden ───────────────────────────────────────────
export class ForbiddenError extends ApiError {
  constructor(message = 'Permission denied') {
    super({
      type: 'authorization_error',
      code: 'permission_denied',
      message,
      statusCode: 403,
    });
    this.name = 'ForbiddenError';
  }
}

// ── 404 Not Found ───────────────────────────────────────────
export class NotFoundError extends ApiError {
  constructor(resource = 'Resource') {
    super({
      type: 'not_found_error',
      code: 'resource_not_found',
      message: `${resource} not found`,
      statusCode: 404,
    });
    this.name = 'NotFoundError';
  }
}

// ── 409 Conflict ────────────────────────────────────────────
export class StateConflictError extends ApiError {
  constructor(message: string) {
    super({
      type: 'conflict_error',
      code: 'state_conflict',
      message,
      statusCode: 409,
    });
    this.name = 'StateConflictError';
  }
}

// ── 422 Unprocessable Entity ────────────────────────────────
export class BusinessRuleError extends ApiError {
  constructor(code: ErrorCode, message: string) {
    super({
      type: 'invalid_request_error',
      code,
      message,
      statusCode: 422,
    });
    this.name = 'BusinessRuleError';
  }
}

// ── 429 Rate Limit ──────────────────────────────────────────
export class RateLimitError extends ApiError {
  constructor() {
    super({
      type: 'rate_limit_error',
      code: 'rate_limit_exceeded',
      message: 'Too many requests. Please try again later.',
      statusCode: 429,
    });
    this.name = 'RateLimitError';
  }
}
