// ============================================================
// GET /api/v1/projects/[project_id] — 取得專案
// ============================================================

import { NextRequest, NextResponse } from 'next/server';
import { apiHandler } from '@/lib/api-handler';
import { ProjectService } from '@/services/project.service';

export const GET = apiHandler(
  async (req, { params, auth }) => {
    const project = await ProjectService.getById(params.project_id, auth!.userId);
    return NextResponse.json(project);
  },
  { requireAuth: true }
);
