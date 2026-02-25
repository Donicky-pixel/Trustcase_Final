// ============================================================
// GET /api/v1/users/me/escrow/balance — 查詢託管餘額
// ============================================================

import { NextResponse } from 'next/server';
import { apiHandler } from '@/lib/api-handler';
import { EscrowService } from '@/services/escrow.service';

export const GET = apiHandler(
  async (req, { auth }) => {
    const balance = await EscrowService.getBalance(auth!.userId);
    return NextResponse.json(balance);
  },
  { requireAuth: true }
);
