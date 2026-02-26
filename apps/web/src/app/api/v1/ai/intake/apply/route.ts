// ============================================================
// POST /api/v1/ai/intake/apply — 一鍵建案
//
// 將拆解結果自動建立:
//   1. Project (draft)
//   2. Spec (draft)
//   3. Milestones (pending) × N
//
// 請求:
//   { "intake_id": "intk_abc123" }
//
// 回應 (201):
//   {
//     "project_id": "proj_xxx",
//     "spec_id": "spec_xxx",
//     "milestone_ids": ["mile_xxx", ...],
//     "message": "專案「...」已建立，含 3 個里程碑"
//   }
//
// 依賴:
//   IntakeService → ProjectService.create()
//                 → SpecService.generate()
//                 → MilestoneService.create() × N
// ============================================================

import { NextRequest, NextResponse } from 'next/server';
import { apiHandler } from '@/lib/api-handler';
import { IntakeService } from '@/services/intake.service';
import { ProjectService } from '@/services/project.service';
import { SpecService } from '@/services/spec.service';
import { MilestoneService } from '@/services/milestone.service';

// ── Wire up service dependencies on first import ────────────
// Phase 0: 各 Service 使用獨立 in-memory Map，需手動同步
// Phase 1: 改用 Prisma 後這段 seed 邏輯可移除
IntakeService.setResolvers({
  createProject: async (userId, data) => {
    const project = await ProjectService.create(userId, data);

    // Sync: MilestoneService 需要在自己的 Map 裡找到 project
    MilestoneService._seedProject({
      id: project.id,
      client_id: userId,
      status: 'in_progress',
      contract_status: 'active',
    });

    return project;
  },
  generateSpec: async (projectId, userId, data) => {
    return SpecService.generate(projectId, userId, {
      description: data.description,
      budget_range: data.budget_range,
    });
  },
  createMilestone: async (projectId, userId, data) => {
    return MilestoneService.create(projectId, userId, data);
  },
});

export const POST = apiHandler(
  async (req, { auth }) => {
    const body = await req.json();

    if (!body.intake_id) {
      return NextResponse.json(
        { error: { type: 'invalid_request_error', code: 'parameter_missing', message: 'Missing required parameter: intake_id' } },
        { status: 400 }
      );
    }

    const result = await IntakeService.apply(body.intake_id, auth!.userId);

    return NextResponse.json(result, { status: 201 });
  },
  { requireAuth: true }
);
