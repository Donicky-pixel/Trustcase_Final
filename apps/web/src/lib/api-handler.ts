// ============================================================
// TrustCase - API Route Handler 包裝器
// 對應文件: TrustCase_API_Specification.md §2.4, §5
// ============================================================

import { NextRequest, NextResponse } from 'next/server';
import { randomUUID } from 'crypto';
import { ApiError } from './errors';
import { verifyAuth, type AuthContext } from './auth';

type RouteHandler = (
  req: NextRequest,
  context: { params: Record<string, string>; auth?: AuthContext }
) => Promise<NextResponse>;

interface HandlerOptions {
  requireAuth?: boolean;
}

export function apiHandler(
  handler: RouteHandler,
  options: HandlerOptions = {}
): RouteHandler {
  return async (req, routeContext) => {
    const requestId =
      req.headers.get('x-request-id') || `req_${randomUUID().replace(/-/g, '').slice(0, 20)}`;

    try {
      let auth: AuthContext | undefined;
      if (options.requireAuth) {
        auth = await verifyAuth(req);
      }

      const params = routeContext?.params || {};
      const response = await handler(req, { params, auth });

      response.headers.set('X-Request-ID', requestId);
      return response;
    } catch (error) {
      if (error instanceof ApiError) {
        return NextResponse.json(
          {
            error: {
              type: error.type,
              code: error.code,
              message: error.message,
              param: error.param,
              request_id: requestId,
            },
          },
          { status: error.statusCode, headers: { 'X-Request-ID': requestId } }
        );
      }

      console.error(`[${requestId}] Unhandled error:`, error);
      return NextResponse.json(
        {
          error: {
            type: 'internal_error',
            code: 'internal_error',
            message: 'An unexpected error occurred',
            request_id: requestId,
          },
        },
        { status: 500, headers: { 'X-Request-ID': requestId } }
      );
    }
  };
}
