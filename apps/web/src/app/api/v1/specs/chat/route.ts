// ============================================================
// POST /api/v1/specs/chat — AI 需求引導對話
// 對應: TrustCase_API_Specification.md §7.5
// 對應 BDD: epic_spec.feature US-SPEC-002
//
// AI Agent 與業主進行需求對話:
//   - 根據 message + context 給出追問/建議
//   - 可能回傳規格書片段 (updated_spec_fragment)
//   - 前端用 suggestions 渲染快速回覆按鈕
//
// Phase 0: Mock AI response (pattern matching)
// Phase 1: Forward to FastAPI AI Worker (SSE streaming)
// ============================================================

import { NextRequest, NextResponse } from 'next/server';
import { apiHandler } from '@/lib/api-handler';
import { SpecService } from '@/services/spec.service';

export const POST = apiHandler(
  async (req, { params, auth }) => {
    const body = await req.json();

    const result = await SpecService.chat(auth!.userId, {
      project_id: body.project_id,
      message: body.message,
      context: body.context,
    });

    return NextResponse.json(result);
  },
  { requireAuth: true }
);
