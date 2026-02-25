// ============================================================
// /api/v1/projects
//   POST — 建立專案
//   GET  — 列出專案
// 對應: TrustCase_API_Specification.md §7.1
// ============================================================

import { NextRequest, NextResponse } from 'next/server';
import { apiHandler } from '@/lib/api-handler';
import { ProjectService } from '@/services/project.service';

export const POST = apiHandler(
  async (req, { params, auth }) => {
    const body = await req.json();
    const project = await ProjectService.create(auth!.userId, {
      title: body.title,
      description: body.description,
      budget_min: body.budget_min,
      budget_max: body.budget_max,
      tech_stack: body.tech_stack,
    });
    return NextResponse.json(project, { status: 201 });
  },
  { requireAuth: true }
);

export const GET = apiHandler(
  async (req, { params, auth }) => {
    const url = new URL(req.url);
    const result = await ProjectService.list(auth!.userId, {
      status: url.searchParams.get('status') || undefined,
      role: (url.searchParams.get('role') as 'client' | 'freelancer') || undefined,
      limit: parseInt(url.searchParams.get('limit') || '20', 10),
      cursor: url.searchParams.get('cursor') || undefined,
    });
    return NextResponse.json(result);
  },
  { requireAuth: true }
);
