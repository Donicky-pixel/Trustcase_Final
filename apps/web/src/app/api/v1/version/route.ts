// ============================================================
// GET /api/v1/version — 版本資訊
// ============================================================

import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    version: process.env.APP_VERSION || '0.1.0',
    api_version: 'v1',
    build: process.env.BUILD_SHA || 'dev',
    environment: process.env.NODE_ENV || 'development',
  });
}
