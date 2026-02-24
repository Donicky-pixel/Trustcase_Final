// ============================================================
// PATCH /api/v1/auth/me/password — 修改密碼
//
// 對應 WBS: 4.2 使用者管理
// ============================================================

import { NextRequest, NextResponse } from 'next/server';
import { apiHandler } from '@/lib/api-handler';
import { changePassword } from '@/services/auth.service';
import { MissingParameterError } from '@/lib/errors';

// ── PATCH /auth/me/password ─────────────────────────────────
// 修改當前使用者密碼
//
// 契約式設計:
// - 前置條件: Bearer token 有效; 提供正確的 current_password + 有效 new_password
// - 後置條件: 密碼已更新; 所有既有 refresh token 撤銷 (強制重新登入)

export const PATCH = apiHandler(
  async (req: NextRequest, { auth }) => {
    const body = await req.json();

    if (!body.current_password) {
      throw new MissingParameterError('current_password');
    }
    if (!body.new_password) {
      throw new MissingParameterError('new_password');
    }

    const result = await changePassword(
      auth!.userId,
      body.current_password,
      body.new_password
    );

    return NextResponse.json({ data: result });
  },
  { requireAuth: true }
);
