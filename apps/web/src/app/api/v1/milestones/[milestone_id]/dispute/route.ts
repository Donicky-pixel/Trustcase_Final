// ============================================================
// POST /api/v1/milestones/[milestone_id]/dispute — 發起爭議
// 對應: TrustCase_API_Specification.md §7.2
// ============================================================

import { NextRequest, NextResponse } from 'next/server';
import { apiHandler } from '@/lib/api-handler';
import { MilestoneService } from '@/services/milestone.service';

export const POST = apiHandler(
  async (req, { params, auth }) => {
    const body = await req.json();
    const ms = await MilestoneService.raiseDispute(
      params.milestone_id,
      auth!.userId,
      {
        type: body.type,
        description: body.description,
        evidence_urls: body.evidence_urls,
      }
    );
    return NextResponse.json({ id: ms.id, status: ms.status, updated_at: ms.updated_at });
  },
  { requireAuth: true }
);
