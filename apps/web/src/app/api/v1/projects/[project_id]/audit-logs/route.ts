// ============================================================
// GET /api/v1/projects/[project_id]/audit-logs — 審計日誌
// 對應: TrustCase_API_Specification.md §7.4
// ============================================================

import { NextRequest, NextResponse } from 'next/server';
import { apiHandler } from '@/lib/api-handler';
import { AuditService } from '@/services/audit.service';

export const GET = apiHandler(
  async (req, { params, auth }) => {
    const url = new URL(req.url);
    const result = await AuditService.getByProject(params.project_id, {
      action: url.searchParams.get('action') || undefined,
      limit: parseInt(url.searchParams.get('limit') || '20', 10),
      cursor: url.searchParams.get('cursor') || undefined,
    });
    return NextResponse.json({
      data: result.data,
      pagination: { has_more: result.has_more, next_cursor: result.next_cursor },
    });
  },
  { requireAuth: true }
);
