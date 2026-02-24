// ============================================================
// POST /api/v1/auth/logout — 登出
//
// 對應 WBS: 4.1 Auth Core
// 對應 API Spec: §3 認證與授權
//
// 契約式設計:
// - 前置條件: 已認證的使用者 (需要有效 access token)
// - 後置條件: access token JTI 加入黑名單; refresh token 若提供也撤銷
// - 錯誤: 401 (未認證)
// ============================================================

import { NextRequest, NextResponse } from 'next/server';
import { apiHandler } from '@/lib/api-handler';
import { logout } from '@/services/auth.service';
import type { LogoutRequest } from '@trustcase/types';

export const POST = apiHandler(
  async (req: NextRequest, { auth }) => {
    // auth 由 apiHandler requireAuth 保證存在
    const body = await req.json().catch(() => ({})) as LogoutRequest;

    const result = await logout(auth!.jti, body.refresh_token);

    return NextResponse.json(result, { status: 200 });
  },
  { requireAuth: true }
);
