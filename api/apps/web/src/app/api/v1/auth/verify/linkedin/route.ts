// ============================================================
// POST /api/v1/auth/verify/linkedin — 完成 LinkedIn 認證
//
// 對應 BDD: US-AUTH-002 業主完成 LinkedIn 認證以解鎖交易功能
// 對應 WBS: 4.3.3 准入驗證
//
// 流程: 前端完成 OAuth 後取得 linkedin_url → POST 至此端點
// Phase 1: 改為 Clerk OAuth callback 自動觸發
// ============================================================

import { NextRequest, NextResponse } from 'next/server';
import { apiHandler } from '@/lib/api-handler';
import { markLinkedInVerified } from '@/services/auth.service';
import { MissingParameterError } from '@/lib/errors';

export const POST = apiHandler(
  async (req: NextRequest, { auth }) => {
    const body = await req.json();

    if (!body.linkedin_url) {
      throw new MissingParameterError('linkedin_url');
    }

    const user = await markLinkedInVerified(auth!.userId, body.linkedin_url);

    return NextResponse.json({ data: user });
  },
  { requireAuth: true }
);
