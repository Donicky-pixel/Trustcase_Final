// ============================================================
// POST /api/v1/auth/verify/github — 完成 GitHub 連結
//
// 對應 BDD: US-AUTH-003 接案者連結 GitHub 帳號
// 對應 WBS: 4.3.3 准入驗證
//
// 流程: 前端完成 OAuth 後取得 github_url → POST 至此端點
// Phase 1: 改為 Clerk OAuth callback 自動觸發
// ============================================================

import { NextRequest, NextResponse } from 'next/server';
import { apiHandler } from '@/lib/api-handler';
import { markGitHubLinked } from '@/services/auth.service';
import { MissingParameterError } from '@/lib/errors';

export const POST = apiHandler(
  async (req: NextRequest, { auth }) => {
    const body = await req.json();

    if (!body.github_url) {
      throw new MissingParameterError('github_url');
    }

    const user = await markGitHubLinked(auth!.userId, body.github_url);

    return NextResponse.json({ data: user });
  },
  { requireAuth: true }
);
