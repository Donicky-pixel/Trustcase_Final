// ============================================================
// POST /api/v1/users/me/escrow/withdraw — 提款
// ============================================================

import { NextRequest, NextResponse } from 'next/server';
import { apiHandler } from '@/lib/api-handler';
import { EscrowService } from '@/services/escrow.service';

export const POST = apiHandler(
  async (req, { auth }) => {
    const body = await req.json();
    const txn = await EscrowService.withdraw(auth!.userId, {
      amount: body.amount,
      bank_account_id: body.bank_account_id,
    });
    return NextResponse.json(txn, { status: 201 });
  },
  { requireAuth: true }
);
