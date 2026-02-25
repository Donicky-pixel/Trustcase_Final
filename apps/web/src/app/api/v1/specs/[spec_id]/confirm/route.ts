// ============================================================
// POST /api/v1/specs/[spec_id]/confirm — 確認規格書
// ============================================================

import { NextRequest, NextResponse } from 'next/server';
import { apiHandler } from '@/lib/api-handler';
import { SpecService } from '@/services/spec.service';

export const POST = apiHandler(
  async (req, { params, auth }) => {
    const spec = await SpecService.confirm(params.spec_id, auth!.userId);
    return NextResponse.json({ id: spec.id, status: spec.status, confirmed_at: spec.confirmed_at });
  },
  { requireAuth: true }
);
