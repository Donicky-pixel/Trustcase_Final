// ============================================================
// POST /api/v1/escrow/[escrow_id]/release — 釋放託管資金
// 對應: TrustCase_API_Specification.md (Escrow Release)
// 對應 BDD: epic_transaction.feature (US-TXN-003)
//
// 流程: escrow held → 接案者 available
// 通常由 milestone approve 自動觸發
// 此端點供管理員手動操作或爭議裁決後使用
//
// 請求:
//   { client_id, freelancer_id, amount, stripe_transfer_id? }
// ============================================================

import { NextRequest, NextResponse } from 'next/server';
import { apiHandler } from '@/lib/api-handler';
import { EscrowService } from '@/services/escrow.service';
import { AuditService } from '@/services/audit.service';

export const POST = apiHandler(
  async (req, { params, auth }) => {
    const body = await req.json();

    const txn = await EscrowService.releaseEscrow(
      params.escrow_id,
      auth!.userId,
      {
        client_id: body.client_id,
        freelancer_id: body.freelancer_id,
        amount: body.amount,
        stripe_transfer_id: body.stripe_transfer_id,
      }
    );

    // 審計
    const milestoneId = params.escrow_id.replace('esc_', 'mile_');
    await AuditService.logAction(
      body.project_id || 'unknown',
      auth!.userId,
      'payment_released',
      {
        escrow_id: params.escrow_id,
        milestone_id: milestoneId,
        amount: body.amount,
        freelancer_id: body.freelancer_id,
        stripe_transfer_id: txn.stripe_ref,
      }
    );

    return NextResponse.json(txn, { status: 201 });
  },
  { requireAuth: true }
);
