// ============================================================
// POST /api/v1/specs/estimate — AI 報價估算
// 對應: TrustCase_API_Specification.md §7.5
// 對應 BDD: epic_spec.feature US-SPEC-002
//
// 根據已確認的 spec 或自由文字描述，估算:
//   - 工時區間 (hours_min, hours_max)
//   - 預算區間 (budget_min, budget_max)
//   - 信心指數 (0-1)
//   - 分項 breakdown
//
// Phase 0: 基於 user_stories 的公式計算
// Phase 1: Forward to FastAPI AI Worker
// ============================================================

import { NextRequest, NextResponse } from 'next/server';
import { apiHandler } from '@/lib/api-handler';
import { SpecService } from '@/services/spec.service';

export const POST = apiHandler(
  async (req, { params, auth }) => {
    const body = await req.json();

    const result = await SpecService.estimate(auth!.userId, {
      spec_id: body.spec_id,
      description: body.description,
      complexity: body.complexity,
    });

    return NextResponse.json(result);
  },
  { requireAuth: true }
);
