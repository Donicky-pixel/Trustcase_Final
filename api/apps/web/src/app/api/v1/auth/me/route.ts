// ============================================================
// GET  /api/v1/auth/me — 取得目前使用者資料
// PATCH /api/v1/auth/me — 更新使用者檔案
//
// 對應 BDD: epic_auth.feature (所有認證後場景)
// 對應 WBS: 4.2 使用者管理
// ============================================================

import { NextRequest, NextResponse } from 'next/server';
import { apiHandler } from '@/lib/api-handler';
import { getMe, updateProfile } from '@/services/auth.service';
import { ValidationError } from '@/lib/errors';

// ── GET /auth/me ────────────────────────────────────────────
// 回傳當前登入使用者的完整公開資料
//
// 契約式設計:
// - 前置條件: Bearer token 有效
// - 後置條件: 回傳 PublicUser (不含 password_hash)

export const GET = apiHandler(
  async (_req, { auth }) => {
    const user = await getMe(auth!.userId);
    return NextResponse.json({ data: user });
  },
  { requireAuth: true }
);

// ── PATCH /auth/me ──────────────────────────────────────────
// 更新使用者檔案 (白名單欄位)
//
// 對應 BDD: US-AUTH-003 接案者新增作品集網址
//
// 契約式設計:
// - 前置條件: Bearer token 有效; body 包含至少一個允許欄位
// - 後置條件: 只有白名單欄位被更新; role/email/password 不可透過此端點修改

const ALLOWED_FIELDS = new Set([
  'display_name',
  'bio',
  'avatar_url',
  'portfolio_url',
  'linkedin_url',
  'github_url',
]);

export const PATCH = apiHandler(
  async (req: NextRequest, { auth }) => {
    const body = await req.json();

    // 只允許更新白名單欄位
    const data: Record<string, string> = {};
    for (const [key, value] of Object.entries(body)) {
      if (ALLOWED_FIELDS.has(key)) {
        if (typeof value !== 'string' && value !== null) {
          throw new ValidationError(`${key} must be a string or null`, key);
        }
        data[key] = value as string;
      }
    }

    if (Object.keys(data).length === 0) {
      throw new ValidationError(
        `No valid fields provided. Allowed: ${[...ALLOWED_FIELDS].join(', ')}`,
        'body'
      );
    }

    const user = await updateProfile(auth!.userId, data);
    return NextResponse.json({ data: user });
  },
  { requireAuth: true }
);
