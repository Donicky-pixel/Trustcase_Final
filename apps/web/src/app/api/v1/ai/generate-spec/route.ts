// ============================================================
// POST /api/v1/ai/generate-spec — AI 生成規格書
// 對應: TrustCase_API_Specification.md §7.5
// ============================================================

import { NextRequest, NextResponse } from 'next/server';
import { apiHandler } from '@/lib/api-handler';
import { SpecService } from '@/services/spec.service';

export const POST = apiHandler(
  async (req, { params, auth }) => {
    const body = await req.json();
    const spec = await SpecService.generate(
      body.project_id || 'standalone',
      auth!.userId,
      {
        description: body.description,
        budget_range: body.budget_range,
        tech_stack: body.tech_stack,
      }
    );
    return NextResponse.json({ spec_json: spec.spec_json, spec_id: spec.id, content_hash: spec.content_hash }, { status: 201 });
  },
  { requireAuth: true }
);
