// ============================================================
// GET /api/v1/version - 系統版本資訊
// 對應文件: TrustCase_API_Specification.md §1.3
// ============================================================

import { NextResponse } from 'next/server';
import { apiHandler } from '@/lib/api-handler';
import { config } from '@/lib/config';
import type { VersionResponse } from '@trustcase/types';

export const GET = apiHandler(async () => {
  const body: VersionResponse = {
    version: config.app.version,
    build: config.app.build,
    environment: config.app.env,
    node_version: process.version,
    timestamp: new Date().toISOString(),
  };

  return NextResponse.json(body);
});
