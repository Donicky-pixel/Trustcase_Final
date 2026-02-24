// ============================================================
// TrustCase - API Route Handler 包裝器
// 對應文件: TrustCase_API_Specification.md §2.4, §5
// ============================================================

import { NextRequest, NextResponse } from 'next/server';
import { randomUUID } from 'crypto';
import { ApiError } from './errors';
import { verifyAuth, type AuthContext } from './auth';
import type { ApiErrorResponse } from '@trustcase/types';

type RouteHandler = (
  req: NextRequest,
  context: { params: Record<string, string>; auth?: AuthContext }
) => Promise<NextResponse>;

interface HandlerOptions {
  /** 是否需要認證。啟用後 context.auth 保證有值 */
  requireAuth?: boolean;
}

/**
 * 統一的 API Route Handler 包裝器
 *
 * 功能：
 * 1. 自動注入 X-Request-ID header
 * 2. 統一錯誤處理 → 標準 ApiErrorResponse
 * 3. Rate limit headers (placeholder)
 * 4. Auth 驗證 hook (Phase 0 預留)
 *
 * @example
 * export const GET = apiHandler(async (req) => {
 *   return NextResponse.json({ data: 'hello' });
 * });
 */
export function apiHandler(
  handler: RouteHandler,
  options: HandlerOptions = {}
): RouteHandler {
  return async (req, context) => {
    // 1. Request ID：優先使用 client 提供的，否則自動生成
    const requestId =
      req.headers.get('x-request-id') || `req_${randomUUID().replace(/-/g, '').slice(0, 20)}`;

    try {
      // 2. Auth guard — 使用 Clerk Token 驗證 (lib/auth.ts)
      let auth: AuthContext | undefined;
      if (options.requireAuth) {
        auth = await verifyAuth(req);
      }

      // 3. 執行實際 handler，注入 auth context
      const response = await handler(req, { ...context, auth });

      // 4. 注入標準 response headers
      response.headers.set('X-Request-ID', requestId);
      response.headers.set('X-RateLimit-Limit', '100');
      response.headers.set('X-RateLimit-Remaining', '99');
      response.headers.set(
        'X-RateLimit-Reset',
        String(Math.floor(Date.now() / 1000) + 60)
      );

      return response;
    } catch (error) {
      // 5. 統一錯誤回應
      if (error instanceof ApiError) {
        const body: ApiErrorResponse = {
          error: {
            type: error.type,
            code: error.code,
            message: error.message,
            ...(error.param && { param: error.param }),
            request_id: requestId,
          },
        };
        return NextResponse.json(body, {
          status: error.statusCode,
          headers: { 'X-Request-ID': requestId },
        });
      }

      // 6. 未預期錯誤 → 500
      console.error(`[${requestId}] Unhandled error:`, error);
      const body: ApiErrorResponse = {
        error: {
          type: 'server_error',
          code: 'internal_error',
          message: 'An unexpected error occurred',
          request_id: requestId,
        },
      };
      return NextResponse.json(body, {
        status: 500,
        headers: { 'X-Request-ID': requestId },
      });
    }
  };
}
