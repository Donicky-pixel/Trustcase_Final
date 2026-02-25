// ============================================================
// /api/v1/milestones/[milestone_id]
//   GET    — 取得單一里程碑
//   PATCH  — 更新里程碑 (僅限 pending)
//   DELETE — 刪除里程碑 (僅限 pending)
// 對應: TrustCase_API_Specification.md §7.2
// ============================================================

import { NextRequest, NextResponse } from 'next/server';
import { apiHandler } from '@/lib/api-handler';
import { MilestoneService } from '@/services/milestone.service';

export const GET = apiHandler(
  async (req, { params, auth }) => {
    const ms = await MilestoneService.getById(params.milestone_id, auth!.userId);
    return NextResponse.json(ms);
  },
  { requireAuth: true }
);

export const PATCH = apiHandler(
  async (req, { params, auth }) => {
    const body = await req.json();
    const ms = await MilestoneService.update(
      params.milestone_id,
      auth!.userId,
      {
        title: body.title,
        description: body.description,
        amount: body.amount,
        due_date: body.due_date,
        sequence: body.sequence,
        checklist: body.checklist,
      }
    );
    return NextResponse.json(ms);
  },
  { requireAuth: true }
);

export const DELETE = apiHandler(
  async (req, { params, auth }) => {
    await MilestoneService.delete(params.milestone_id, auth!.userId);
    return new NextResponse(null, { status: 204 });
  },
  { requireAuth: true }
);
