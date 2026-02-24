// ============================================================
// POST /api/v1/auth/register — 使用者註冊
//
// 對應 BDD: epic_auth.feature US-AUTH-001
// 對應 WBS: 4.1 Auth Core
// 對應 API Spec: §3 認證與授權
//
// 契約式設計:
// - 前置條件: email 有效、密碼 ≥ 8 字元、role ∈ {client, freelancer}、display_name ≥ 2 字元
// - 後置條件: 使用者已建立、返回 AuthUser + JWT token pair
// - 錯誤: 400 (validation), 409 (email exists)
// ============================================================

import { NextRequest, NextResponse } from 'next/server';
import { apiHandler } from '@/lib/api-handler';
import { register } from '@/services/auth.service';
import type { RegisterRequest } from '@trustcase/types';

export const POST = apiHandler(async (req: NextRequest) => {
  const body = (await req.json()) as RegisterRequest;

  const result = await register(body);

  return NextResponse.json(result, { status: 201 });
});
