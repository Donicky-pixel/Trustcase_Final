// ============================================================
// POST /api/v1/contracts/[contract_id]/sign — 簽署合約
// 對應: TrustCase_API_Specification.md §7.3
// ============================================================

import { NextRequest, NextResponse } from 'next/server';
import { apiHandler } from '@/lib/api-handler';
import { ContractService } from '@/services/contract.service';

export const POST = apiHandler(
  async (req, { params, auth }) => {
    const body = await req.json();
    const ipAddress = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || '0.0.0.0';
    const contract = await ContractService.sign(
      params.contract_id,
      auth!.userId,
      { agreed_to_terms: body.agreed_to_terms, ip_address: ipAddress }
    );
    return NextResponse.json(contract);
  },
  { requireAuth: true }
);
