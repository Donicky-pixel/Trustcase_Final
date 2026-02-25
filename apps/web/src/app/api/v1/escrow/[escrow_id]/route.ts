// ============================================================
// GET /api/v1/escrow/[escrow_id] — 查詢單筆託管紀錄
// 對應: TrustCase_API_Specification.md (Escrow)
// 對應 BDD: epic_transaction.feature (US-TXN-001)
//
// 回傳:
//   { id, milestone_id, amount, currency, status, funded_at,
//     released_at, transactions[] }
// ============================================================

import { NextRequest, NextResponse } from 'next/server';
import { apiHandler } from '@/lib/api-handler';
import { EscrowService } from '@/services/escrow.service';

export const GET = apiHandler(
  async (req, { params, auth }) => {
    const escrow = await EscrowService.getEscrowById(
      params.escrow_id,
      auth!.userId
    );
    return NextResponse.json(escrow);
  },
  { requireAuth: true }
);
