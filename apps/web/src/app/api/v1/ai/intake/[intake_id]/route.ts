// ============================================================
// GET /api/v1/ai/intake/[intake_id] — 查詢拆解結果
//
// 用途:
//   1. 前端收到 intake_id 後，polling 查詢結果（Phase 1 可改 SSE）
//   2. apply 前讓使用者預覽/編輯
// ============================================================

import { NextRequest, NextResponse } from 'next/server';
import { apiHandler } from '@/lib/api-handler';
import { IntakeService } from '@/services/intake.service';

export const GET = apiHandler(
  async (req, { params, auth }) => {
    const result = await IntakeService.getById(params.intake_id);
    if (!result) {
      return NextResponse.json(
        { error: { type: 'not_found_error', code: 'resource_not_found', message: 'Intake result not found or expired' } },
        { status: 404 }
      );
    }
    return NextResponse.json(result);
  },
  { requireAuth: true }
);
