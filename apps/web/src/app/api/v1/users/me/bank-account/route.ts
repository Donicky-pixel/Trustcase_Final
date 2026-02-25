// ============================================================
// /api/v1/users/me/bank-account
//   POST — 新增銀行帳戶
//   GET  — 列出銀行帳戶
// ============================================================

import { NextRequest, NextResponse } from 'next/server';
import { apiHandler } from '@/lib/api-handler';
import { EscrowService } from '@/services/escrow.service';

export const POST = apiHandler(
  async (req, { auth }) => {
    const body = await req.json();
    const account = await EscrowService.addBankAccount(auth!.userId, {
      bank_name: body.bank_name,
      account_number: body.account_number,
      routing_number: body.routing_number,
    });
    return NextResponse.json(account, { status: 201 });
  },
  { requireAuth: true }
);

export const GET = apiHandler(
  async (req, { auth }) => {
    const accounts = await EscrowService.getBankAccounts(auth!.userId);
    return NextResponse.json({ data: accounts });
  },
  { requireAuth: true }
);
