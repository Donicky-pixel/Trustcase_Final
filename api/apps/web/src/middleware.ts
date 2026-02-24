// ============================================================
// TrustCase - Next.js Middleware
// 對應文件: TrustCase_Project_Structure.md §5.1
// 對應 WBS:  4.1.3 Middleware 配置
//
// Phase 1: 使用 Clerk Middleware
//   import { clerkMiddleware } from '@clerk/nextjs/server';
//   export default clerkMiddleware();
//
// Phase 0: 基礎路由保護 (不依賴 Clerk SDK)
// ============================================================

import { NextRequest, NextResponse } from 'next/server';

/**
 * 公開路由 — 不需認證即可存取
 * 對應 config.clerk.publicRoutes
 */
const PUBLIC_ROUTE_PATTERNS = [
  /^\/$/, // 首頁
  /^\/sign-in/, // Clerk 登入
  /^\/sign-up/, // Clerk 註冊
  /^\/api\/v1\/health$/, // Health check
  /^\/api\/v1\/version$/, // Version info
  /^\/api\/v1\/webhooks\//, // All webhooks (Stripe, Clerk)
  /^\/api\/v1\/auth\/register$/, // 註冊
  /^\/api\/v1\/auth\/login$/, // 登入
  /^\/api\/v1\/auth\/refresh$/, // Token 更新
];

/**
 * 需要完成 Onboarding (角色選擇) 才能存取的路由
 */
const ONBOARDING_EXEMPT = [
  /^\/onboarding/, // Onboarding 本身
  /^\/api\/v1\/auth\/role$/, // 角色選擇 API
  /^\/api\/v1\/auth\/me$/, // 取得個人資料
  /^\/sign-out/, // 登出
];

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // 1. 公開路由 → 直接放行
  if (PUBLIC_ROUTE_PATTERNS.some((p) => p.test(pathname))) {
    return NextResponse.next();
  }

  // 2. 靜態資源 → 放行
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/favicon') ||
    pathname.includes('.')
  ) {
    return NextResponse.next();
  }

  // 3. 檢查認證 Token 是否存在
  // Phase 1: Clerk Middleware 會自動處理
  // Phase 0: 僅檢查 cookie 或 header
  const hasSession =
    req.cookies.has('__session') ||
    req.cookies.has('__clerk_db_jwt') ||
    req.headers.has('authorization');

  if (!hasSession) {
    // 未認證 → 導向登入頁
    if (pathname.startsWith('/api/')) {
      // API 路由回 401
      return NextResponse.json(
        {
          error: {
            type: 'authentication_error',
            code: 'authentication_failed',
            message: 'Authentication required',
            request_id: `req_${crypto.randomUUID().replace(/-/g, '').slice(0, 20)}`,
          },
        },
        { status: 401 }
      );
    }

    // 頁面路由 → 302 重導
    const signInUrl = new URL('/sign-in', req.url);
    signInUrl.searchParams.set('redirect_url', pathname);
    return NextResponse.redirect(signInUrl);
  }

  // 4. Phase 1: 檢查使用者是否已選擇角色 (Onboarding guard)
  // 此處在 Phase 1 可從 Clerk session claims 中檢查 metadata.role
  // 如果 role 為 null 且不在 ONBOARDING_EXEMPT 中，重導至 /onboarding/role

  return NextResponse.next();
}

/**
 * Matcher: 需要 middleware 處理的路由
 * 排除靜態資源和 Next.js 內部路由
 */
export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder files
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
