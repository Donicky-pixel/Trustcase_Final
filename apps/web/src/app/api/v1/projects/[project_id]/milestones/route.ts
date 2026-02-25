// ============================================================
// /api/v1/projects/[project_id]/milestones
//   POST — 建立里程碑
//   GET  — 列出里程碑
// 對應: TrustCase_API_Specification.md §7.2
// ============================================================

import { NextRequest, NextResponse } from 'next/server';
import { apiHandler } from '@/lib/api-handler';
import { MilestoneService } from '@/services/milestone.service';

export const POST = apiHandler(
  async (req, { params, auth }) => {
    const body = await req.json();
    const milestone = await MilestoneService.create(
      params.project_id,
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
    return NextResponse.json(milestone, { status: 201 });
  },
  { requireAuth: true }
);

export const GET = apiHandler(
  async (req, { params, auth }) => {
    const url = new URL(req.url);
    const limit = parseInt(url.searchParams.get('limit') || '20', 10);
    const cursor = url.searchParams.get('cursor') || undefined;

    const result = await MilestoneService.listByProject(
      params.project_id,
      auth!.userId,
      { limit, cursor }
    );
    return NextResponse.json(result);
  },
  { requireAuth: true }
);
