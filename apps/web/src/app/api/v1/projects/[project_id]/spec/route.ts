// ============================================================
// GET /api/v1/projects/[project_id]/spec — 取得專案規格書
// 對應: TrustCase_API_Specification.md §7.1
// 對應 BDD: epic_spec.feature
//
// 回傳專案最新版本的規格書。
// 若指定 ?version=N 則取特定版本。
// 若指定 ?all=true 則回傳所有版本。
// ============================================================

import { NextRequest, NextResponse } from 'next/server';
import { apiHandler } from '@/lib/api-handler';
import { SpecService } from '@/services/spec.service';
import { ProjectService } from '@/services/project.service';

export const GET = apiHandler(
  async (req, { params, auth }) => {
    const url = new URL(req.url);
    const allVersions = url.searchParams.get('all') === 'true';
    const versionParam = url.searchParams.get('version');

    // 驗證專案存在 + 權限
    await ProjectService.getById(params.project_id, auth!.userId);

    if (allVersions) {
      // 回傳所有版本
      const specs = await SpecService.getByProject(params.project_id);
      return NextResponse.json({
        data: specs,
        total: specs.length,
      });
    }

    if (versionParam) {
      // 取特定版本
      const specs = await SpecService.getByProject(params.project_id);
      const target = specs.find((s) => s.version === parseInt(versionParam, 10));
      if (!target) {
        return NextResponse.json(
          { error: { type: 'not_found_error', code: 'resource_not_found', message: `Spec version ${versionParam} not found` } },
          { status: 404 }
        );
      }
      return NextResponse.json(target);
    }

    // 預設: 取最新版
    const spec = await SpecService.getLatestByProject(params.project_id);
    if (!spec) {
      return NextResponse.json(
        { error: { type: 'not_found_error', code: 'resource_not_found', message: 'No spec found for this project. Use POST /ai/generate-spec to create one.' } },
        { status: 404 }
      );
    }

    return NextResponse.json(spec);
  },
  { requireAuth: true }
);
