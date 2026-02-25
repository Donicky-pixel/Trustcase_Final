// ============================================================
// POST /api/v1/escrow/[escrow_id]/refund — 退款（託管 → 業主）
// 對應: TrustCase_API_Specification.md (Escrow Refund)
// 對應 BDD: epic_transaction.feature (US-TXN-004 爭議裁決)
//
// 支援:
//   - 全額退款: amount === 原入金金額
//   - 部分退款: amount < 原入金金額（爭議裁決場景）
//
// Phase 0: 調整 in-memory balance
// Phase 1: Stripe Refund API → 退回信用卡
//
// 請求:
//   { client_id, amount, reason, stripe_refund_id? }
// ============================================================

import { NextRequest, NextResponse } from 'next/server';
import { apiHandler } from '@/lib/api-handler';
import { EscrowService } from '@/services/escrow.service';
import { AuditService } from '@/services/audit.service';

export const POST = apiHandler(
  async (req, { params, auth }) => {
    const body = await req.json();

    const txn = await EscrowService.refundEscrow(
      params.escrow_id,
      auth!.userId,
      {
        client_id: body.client_id,
        amount: body.amount,
        reason: body.reason || 'Refund requested',
        stripe_refund_id: body.stripe_refund_id,
      }
    );

    // 審計
    const milestoneId = params.escrow_id.replace('esc_', 'mile_');
    await AuditService.logAction(
      body.project_id || 'unknown',
      auth!.userId,
      'payment_refunded',
      {
        escrow_id: params.escrow_id,
        milestone_id: milestoneId,
        amount: body.amount,
        client_id: body.client_id,
        reason: body.reason,
        stripe_refund_id: txn.stripe_ref,
      }
    );

    return NextResponse.json(txn, { status: 201 });
  },
  { requireAuth: true }
);
