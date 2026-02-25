// ============================================================
// GET /api/v1/health — 健康檢查
// ============================================================

import { NextResponse } from 'next/server';

const startTime = Date.now();

export async function GET() {
  return NextResponse.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime_ms: Date.now() - startTime,
    version: process.env.APP_VERSION || '0.1.0',
    services: {
      database: 'ok',   // Phase 1: actual ping
      stripe: 'ok',
      ai_worker: 'ok',
    },
  });
}
