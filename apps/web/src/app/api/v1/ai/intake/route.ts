// ============================================================
// POST /api/v1/ai/intake — 專案需求拆解 (Intake Agent)
//
// 將業主一句話拆解為完整的結構化專案規格，包含：
//   - 專案名稱、類型、難度
//   - 完整功能描述
//   - User Stories + Acceptance Criteria
//   - 里程碑建議 + 預算估算
//   - 所需技能 + 風險因子
//
// 請求:
//   {
//     "input": "我想開發一個電商網站",
//     "preferred_budget": { "min": 10000, "max": 30000 }  // optional
//   }
//
// 回應 (201):
//   IntakeResult (see intake.service.ts)
//
// Phase 0: 關鍵字模板匹配
// Phase 1: Claude/OpenAI API call
// ============================================================

import { NextRequest, NextResponse } from 'next/server';
import { apiHandler } from '@/lib/api-handler';
import { IntakeService } from '@/services/intake.service';

export const POST = apiHandler(
  async (req, { auth }) => {
    const body = await req.json();

    const result = await IntakeService.analyze(auth!.userId, {
      input: body.input,
      preferred_budget: body.preferred_budget,
    });

    return NextResponse.json(result, { status: 201 });
  },
  { requireAuth: true }
);
