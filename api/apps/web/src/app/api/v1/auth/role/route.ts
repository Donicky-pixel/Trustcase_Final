// ============================================================
// POST /api/v1/auth/role — 首次角色選擇 (Onboarding)
//
// 對應 BDD: US-AUTH-001 我應被導向至角色選擇頁面
// 對應 WBS: 4.2.3 角色選擇流程
// ============================================================

import { NextRequest, NextResponse } from 'next/server';
import { apiHandler } from '@/lib/api-handler';
import { selectRole } from '@/services/auth.service';
import { MissingParameterError } from '@/lib/errors';

// ── POST /auth/role ─────────────────────────────────────────
// 設定使用者角色 (client | freelancer)
//
// 契約式設計:
// - 前置條件: Bearer token 有效; role ∈ {client, freelancer}
// - 後置條件: 角色已設定; 後續可透過管理員更改

export const POST = apiHandler(
  async (req: NextRequest, { auth }) => {
    const body = await req.json();

    if (!body.role) {
      throw new MissingParameterError('role');
    }

    const user = await selectRole(auth!.userId, body.role);
    return NextResponse.json({ data: user });
  },
  { requireAuth: true }
);
