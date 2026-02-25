// ============================================================
// POST /api/v1/deliverables/[milestone_id]/verify
//   驗證交付物 SHA-256 Hash 完整性
//
// 對應: TrustCase_Module_Specification.md §2.2 verifyLogIntegrity
// 對應 BDD: epic_audit.feature (存證驗證)
//
// 用途:
//   1. 業主/接案者可上傳本地檔案 hash 比對 DB 紀錄
//   2. 系統可從 S3 重新計算 hash 比對 (Phase 1)
//   3. 審計留存：誰在什麼時候做了驗證
//
// 請求:
//   { "hash": "sha256:abc..." }  ← 可選，不提供則系統自行比對
//
// 回傳:
//   { valid, stored_hash, calculated_hash, verified_at, milestone_id, file_name }
// ============================================================

import { NextRequest, NextResponse } from 'next/server';
import { apiHandler } from '@/lib/api-handler';
import { DeliverableService } from '@/services/deliverable.service';
import { MilestoneService } from '@/services/milestone.service';

// ── Phase 0: Wire resolver ──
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

export const POST = apiHandler(
  async (req, { params, auth }) => {
    const body = await req.json().catch(() => ({}));

    const result = await DeliverableService.verifyIntegrity(
      params.milestone_id,
      auth!.userId,
      body.hash
    );

    return NextResponse.json(result);
  },
  { requireAuth: true }
);
