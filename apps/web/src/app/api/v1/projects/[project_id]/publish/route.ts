// ============================================================
// POST /api/v1/projects/[project_id]/publish — 發布專案
// 對應: TrustCase_API_Specification.md §7.1
// ============================================================

import { NextRequest, NextResponse } from 'next/server';
import { apiHandler } from '@/lib/api-handler';
import { ProjectService } from '@/services/project.service';

export const POST = apiHandler(
  async (req, { params, auth }) => {
    const project = await ProjectService.publish(params.project_id, auth!.userId);
    return NextResponse.json({
      id: project.id,
      status: project.status,
      published_at: project.published_at,
    });
  },
  { requireAuth: true }
);
