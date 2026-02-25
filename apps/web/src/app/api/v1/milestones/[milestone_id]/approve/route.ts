// ============================================================
// POST /api/v1/milestones/[milestone_id]/approve — 驗收通過並釋放款項
// 對應: TrustCase_Module_Specification.md §1.3
// ============================================================

import { NextRequest, NextResponse } from 'next/server';
import { apiHandler } from '@/lib/api-handler';
import { MilestoneService } from '@/services/milestone.service';

export const POST = apiHandler(
  async (req, { params, auth }) => {
    const result = await MilestoneService.approveMilestone(params.milestone_id, auth!.userId);
    return NextResponse.json({
      id: result.milestone.id,
      status: result.milestone.status,
      transfer: result.transfer,
    });
  },
  { requireAuth: true }
);
