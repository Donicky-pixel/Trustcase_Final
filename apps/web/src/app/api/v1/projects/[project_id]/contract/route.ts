// ============================================================
// POST /api/v1/projects/[project_id]/contract — 生成合約
// GET  /api/v1/projects/[project_id]/contract — 取得合約
// 對應: TrustCase_API_Specification.md §7.3
// ============================================================

import { NextRequest, NextResponse } from 'next/server';
import { apiHandler } from '@/lib/api-handler';
import { ContractService } from '@/services/contract.service';

export const POST = apiHandler(
  async (req, { params, auth }) => {
    const body = await req.json().catch(() => ({}));
    const contract = await ContractService.generate(
      params.project_id,
      auth!.userId,
      body.terms
    );
    return NextResponse.json(contract, { status: 201 });
  },
  { requireAuth: true }
);

export const GET = apiHandler(
  async (req, { params, auth }) => {
    const contract = await ContractService.getByProject(params.project_id);
    if (!contract) {
      return NextResponse.json(
        { error: { type: 'not_found_error', code: 'resource_not_found', message: 'No contract found for this project' } },
        { status: 404 }
      );
    }
    return NextResponse.json(contract);
  },
  { requireAuth: true }
);
