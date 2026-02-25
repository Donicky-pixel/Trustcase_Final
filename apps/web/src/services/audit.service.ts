// ============================================================
// TrustCase - AuditService
// 對應文件: TrustCase_Module_Specification.md §模組 2
// Phase 0: In-memory. Phase 1: Prisma
// ============================================================

import { createHash, randomUUID } from 'crypto';
import type { AuditAction, AuditLog } from '../lib/types';

// Phase 0: In-memory store
const auditLogs: AuditLog[] = [];

export const AuditService = {
  /**
   * 記錄審計事件 — 不可篡改
   *
   * 前置條件: projectId, userId, action 必須有效; payload 非空
   * 後置條件: log 已寫入; payloadHash = SHA-256(JSON(payload))
   */
  async logAction(
    projectId: string,
    userId: string,
    action: AuditAction,
    payload: Record<string, unknown>,
    context: { ipAddress?: string; userAgent?: string } = {}
  ): Promise<AuditLog> {
    const payloadStr = JSON.stringify(payload, Object.keys(payload).sort());
    const payloadHash = `sha256:${createHash('sha256').update(payloadStr).digest('hex')}`;

    const log: AuditLog = {
      id: `log_${randomUUID().replace(/-/g, '').slice(0, 16)}`,
      project_id: projectId,
      user_id: userId,
      action,
      payload,
      payload_hash: payloadHash,
      ip_address: context.ipAddress || '0.0.0.0',
      user_agent: context.userAgent,
      created_at: new Date().toISOString(),
    };

    auditLogs.push(log);
    // Immutable: no update/delete methods exposed
    return log;
  },

  /** 查詢專案的審計日誌 */
  async getByProject(
    projectId: string,
    opts: { action?: string; limit?: number; cursor?: string } = {}
  ): Promise<{ data: AuditLog[]; has_more: boolean; next_cursor?: string }> {
    let filtered = auditLogs.filter((l) => l.project_id === projectId);
    if (opts.action) filtered = filtered.filter((l) => l.action === opts.action);

    // Sort newest first
    filtered.sort((a, b) => b.created_at.localeCompare(a.created_at));

    const limit = opts.limit || 20;
    let startIdx = 0;
    if (opts.cursor) {
      const idx = filtered.findIndex((l) => l.id === opts.cursor);
      if (idx >= 0) startIdx = idx + 1;
    }

    const page = filtered.slice(startIdx, startIdx + limit + 1);
    const hasMore = page.length > limit;
    if (hasMore) page.pop();

    return {
      data: page,
      has_more: hasMore,
      next_cursor: hasMore ? page[page.length - 1]?.id : undefined,
    };
  },

  // Test helpers
  _getAll: () => [...auditLogs],
  _clear: () => { auditLogs.length = 0; },
};
