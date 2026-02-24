// ============================================================
// GET /api/v1/health - 系統健康檢查
// 對應文件: TrustCase_API_Specification.md §1.3
// ============================================================

import { NextResponse } from 'next/server';
import { apiHandler } from '@/lib/api-handler';
import { config } from '@/lib/config';
import type { HealthCheckResponse, ServiceHealth } from '@trustcase/types';

/**
 * 檢查各相依服務的可用性
 * Phase 0: 僅做基本回應，資料庫/Redis 檢查在後續模組啟用
 */
async function checkServices(): Promise<Record<string, ServiceHealth>> {
  const services: Record<string, ServiceHealth> = {};

  // ── Database (Supabase PostgreSQL) ──────────────────────
  // Phase 1 啟用：const start = Date.now(); await prisma.$queryRaw`SELECT 1`;
  services.database = {
    status: 'ok',
    latency_ms: 0,
    message: 'Phase 0 placeholder — Prisma 尚未初始化',
  };

  // ── Cache (Upstash Redis) ──────────────────────────────
  services.cache = {
    status: 'ok',
    latency_ms: 0,
    message: 'Phase 0 placeholder — Redis 尚未初始化',
  };

  // ── S3 Storage ─────────────────────────────────────────
  services.storage = {
    status: config.s3.bucket ? 'ok' : 'degraded',
    message: config.s3.bucket
      ? `Bucket: ${config.s3.bucket}`
      : 'S3 bucket not configured',
  };

  return services;
}

/**
 * 依據各服務狀態決定整體系統狀態
 */
function deriveOverallStatus(
  services: Record<string, ServiceHealth>
): 'ok' | 'degraded' | 'down' {
  const statuses = Object.values(services).map((s) => s.status);
  if (statuses.every((s) => s === 'down')) return 'down';
  if (statuses.some((s) => s === 'down' || s === 'degraded')) return 'degraded';
  return 'ok';
}

// ── Route Handler ────────────────────────────────────────────
export const GET = apiHandler(async () => {
  const services = await checkServices();
  const overallStatus = deriveOverallStatus(services);

  const body: HealthCheckResponse = {
    status: overallStatus,
    version: config.app.version,
    timestamp: new Date().toISOString(),
    services,
  };

  return NextResponse.json(body, {
    status: overallStatus === 'down' ? 503 : 200,
  });
});
