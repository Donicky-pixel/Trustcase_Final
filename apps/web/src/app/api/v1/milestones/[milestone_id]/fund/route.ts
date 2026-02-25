// ============================================================
// POST /api/v1/milestones/[milestone_id]/fund — 入金里程碑
// 對應: TrustCase_Module_Specification.md §1.1
// ============================================================

import { NextRequest, NextResponse } from 'next/server';
import { apiHandler } from '@/lib/api-handler';
import { MilestoneService } from '@/services/milestone.service';

export const POST = apiHandler(
  async (req, { params, auth }) => {
    const result = await MilestoneService.fundMilestone(params.milestone_id, auth!.userId);
    return NextResponse.json(result);
  },
  { requireAuth: true }
);
