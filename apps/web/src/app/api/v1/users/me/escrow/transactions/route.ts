// ============================================================
// GET /api/v1/users/me/escrow/transactions — 查詢交易記錄
// ============================================================

import { NextRequest, NextResponse } from 'next/server';
import { apiHandler } from '@/lib/api-handler';
import { EscrowService } from '@/services/escrow.service';

export const GET = apiHandler(
  async (req, { auth }) => {
    const url = new URL(req.url);
    const result = await EscrowService.getTransactions(auth!.userId, {
      type: url.searchParams.get('type') || undefined,
      limit: parseInt(url.searchParams.get('limit') || '20', 10),
      cursor: url.searchParams.get('cursor') || undefined,
    });
    return NextResponse.json(result);
  },
  { requireAuth: true }
);
