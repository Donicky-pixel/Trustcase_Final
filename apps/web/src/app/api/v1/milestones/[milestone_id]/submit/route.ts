// ============================================================
// POST /api/v1/milestones/[milestone_id]/submit — 提交交付物
// 對應: TrustCase_Module_Specification.md §1.2
// ============================================================

import { NextRequest, NextResponse } from 'next/server';
import { apiHandler } from '@/lib/api-handler';
import { MilestoneService } from '@/services/milestone.service';

export const POST = apiHandler(
  async (req, { params, auth }) => {
    const body = await req.json();
    const ms = await MilestoneService.submitDelivery(
      params.milestone_id,
      auth!.userId,
      {
        file_name: body.file_name,
        file_size: body.file_size || 0,
        file_type: body.file_type || 'application/zip',
        description: body.description,
      }
    );
    return NextResponse.json({
      milestone_id: ms.id,
      status: ms.status,
      delivery: ms.delivery,
      submitted_at: ms.delivery?.submitted_at,
    });
  },
  { requireAuth: true }
);
