// ============================================================
// PATCH /api/v1/milestones/[milestone_id]/checklist — 更新驗收清單
// 對應: TrustCase_API_Specification.md §7.2
// ============================================================

import { NextRequest, NextResponse } from 'next/server';
import { apiHandler } from '@/lib/api-handler';
import { MilestoneService } from '@/services/milestone.service';

export const PATCH = apiHandler(
  async (req, { params, auth }) => {
    const body = await req.json();
    const result = await MilestoneService.updateChecklist(
      params.milestone_id,
      auth!.userId,
      { item_index: body.item_index, checked: body.checked }
    );
    return NextResponse.json(result);
  },
  { requireAuth: true }
);
