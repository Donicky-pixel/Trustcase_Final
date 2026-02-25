// ============================================================
// GET /api/v1/contracts/[contract_id] — 合約詳情
// 對應: TrustCase_API_Specification.md §7.3
// 對應 BDD: epic_audit.feature (US-AUDIT-001)
//
// 回傳完整合約資訊，含:
//   - terms (合約條款)
//   - signatures (雙方簽名 + IP + 時間)
//   - content_hash (合約內容 SHA-256)
//   - status (draft/pending/active/completed)
// ============================================================

import { NextRequest, NextResponse } from 'next/server';
import { apiHandler } from '@/lib/api-handler';
import { ContractService } from '@/services/contract.service';

export const GET = apiHandler(
  async (req, { params, auth }) => {
    const contract = await ContractService.getById(params.contract_id, auth!.userId);
    if (!contract) {
      return NextResponse.json(
        { error: { type: 'not_found_error', code: 'resource_not_found', message: 'Contract not found' } },
        { status: 404 }
      );
    }
    return NextResponse.json(contract);
  },
  { requireAuth: true }
);
