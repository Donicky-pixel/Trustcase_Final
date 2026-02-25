// ============================================================
// GET /api/v1/deliverables/[milestone_id]/download
//   生成交付物下載 Presigned URL
//
// 對應: TrustCase_Module_Specification.md §1.2 後置條件
// 對應 BDD: epic_transaction.feature (交付物下載)
//
// 回傳:
//   { download_url, file_name, file_size, content_hash, expires_at }
//
// Phase 0: Mock presigned URL
// Phase 1: S3 getSignedUrl('getObject')
// ============================================================

import { NextRequest, NextResponse } from 'next/server';
import { apiHandler } from '@/lib/api-handler';
import { DeliverableService } from '@/services/deliverable.service';
import { MilestoneService } from '@/services/milestone.service';

// ── Phase 0: Wire resolver on first import ──
// 這讓 DeliverableService 能透過 MilestoneService 取得 milestone + project
DeliverableService.setMilestoneResolver((milestoneId: string) => {
  const ms = MilestoneService._getMilestone(milestoneId);
  if (!ms) return null;
  const proj = MilestoneService._getProject(ms.project_id);
  if (!proj) return null;
  return {
    milestone: ms,
    project: {
      id: proj.id,
      client_id: proj.client_id,
      freelancer_id: proj.freelancer_id,
    },
  };
});

export const GET = apiHandler(
  async (req, { params, auth }) => {
    const result = await DeliverableService.getDownloadUrl(
      params.milestone_id,
      auth!.userId
    );
    return NextResponse.json(result);
  },
  { requireAuth: true }
);
