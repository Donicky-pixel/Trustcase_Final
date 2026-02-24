// ============================================================
// POST /api/v1/auth/refresh — 刷新 Token
//
// 對應 WBS: 4.1 Auth Core
// 對應 API Spec: §3 認證與授權
//
// 契約式設計:
// - 前置條件: 有效未被撤銷的 refresh token
// - 後置條件: 舊 refresh token 撤銷，返回新 token pair (Rotation)
// - 安全: Refresh Token Rotation — 每個 refresh token 僅能使用一次
// - 錯誤: 400 (missing token), 401 (invalid/expired/revoked)
// ============================================================

import { NextRequest, NextResponse } from 'next/server';
import { apiHandler } from '@/lib/api-handler';
import { refresh } from '@/services/auth.service';
import type { RefreshRequest } from '@trustcase/types';

export const POST = apiHandler(async (req: NextRequest) => {
  const body = (await req.json()) as RefreshRequest;

  const result = await refresh(body.refresh_token);

  return NextResponse.json(result, { status: 200 });
});
