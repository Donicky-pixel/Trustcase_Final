// ============================================================
// GET /api/v1/users/me/contracts — 我的合約列表
// 對應: TrustCase_API_Specification.md §7.3
//
// 查詢參數:
//   ?status=active     篩選狀態
//   ?limit=20          每頁數量
//   ?cursor=cont_xxx   分頁游標
//
// 回傳使用者作為 client 或 freelancer 的所有合約
// ============================================================

import { NextRequest, NextResponse } from 'next/server';
import { apiHandler } from '@/lib/api-handler';
import { ContractService } from '@/services/contract.service';
import type { ContractStatus } from '@/lib/types';

export const GET = apiHandler(
  async (req, { params, auth }) => {
    const url = new URL(req.url);
    const result = await ContractService.listByUser(auth!.userId, {
      status: (url.searchParams.get('status') as ContractStatus) || undefined,
      limit: parseInt(url.searchParams.get('limit') || '20', 10),
      cursor: url.searchParams.get('cursor') || undefined,
    });
    return NextResponse.json(result);
  },
  { requireAuth: true }
);
