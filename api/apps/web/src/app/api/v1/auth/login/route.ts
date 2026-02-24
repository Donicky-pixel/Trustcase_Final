// ============================================================
// POST /api/v1/auth/login — 使用者登入
//
// 對應 BDD: epic_auth.feature US-AUTH-001
// 對應 WBS: 4.1 Auth Core
// 對應 API Spec: §3 認證與授權
//
// 契約式設計:
// - 前置條件: email + password 均提供
// - 後置條件: 驗證通過返回 AuthUser + JWT token pair
// - 安全: 統一錯誤訊息，不洩漏 email 是否存在
// - 錯誤: 400 (validation), 401 (invalid credentials)
// ============================================================

import { NextRequest, NextResponse } from 'next/server';
import { apiHandler } from '@/lib/api-handler';
import { login } from '@/services/auth.service';
import type { LoginRequest } from '@trustcase/types';

export const POST = apiHandler(async (req: NextRequest) => {
  const body = (await req.json()) as LoginRequest;

  const result = await login(body);

  return NextResponse.json(result, { status: 200 });
});
