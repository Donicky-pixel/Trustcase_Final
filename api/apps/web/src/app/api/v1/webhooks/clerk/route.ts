// ============================================================
// POST /api/v1/webhooks/clerk — Clerk Webhook Handler
//
// 對應文件: TrustCase_API_Specification.md §9.2 Clerk Webhooks
// 對應 WBS:  4.2.1 Clerk Webhook 處理
//
// 事件處理:
//   user.created     → 建立本地使用者記錄
//   user.updated     → 同步使用者資料
//   user.deleted     → 軟刪除使用者
//   session.created  → 記錄登入事件 (審計)
//
// 安全:
//   - Svix signature verification (svix-id, svix-timestamp, svix-signature)
//   - 5 分鐘 replay protection
//   - 冪等性 (event ID dedup)
//
// Phase 0 Note:
//   因為 Phase 0 使用自建 JWT 而非 Clerk，此 handler 為 Phase 1 預留骨架。
//   目前接收事件並記錄日誌，不做實際資料庫操作。
//
// Phase 1: 使用 svix 套件 Webhook.verify() 替換手動驗證
// ============================================================

import { NextRequest, NextResponse } from 'next/server';
import {
  verifyClerkSignature,
  handleClerkEvent,
} from '@/services/webhook.service';

// ── Route Handler ───────────────────────────────────────────

export async function POST(req: NextRequest): Promise<NextResponse> {
  const requestId = req.headers.get('x-request-id') || crypto.randomUUID();

  try {
    // 1. 讀取 raw body
    const rawBody = await req.text();

    // 2. 驗證 Clerk Webhook 簽名 (Svix)
    const isValid = verifyClerkSignature(req.headers, rawBody);

    if (!isValid) {
      console.error(`[${requestId}] Clerk webhook signature verification failed`);
      return NextResponse.json(
        {
          error: {
            type: 'invalid_request_error',
            code: 'webhook_signature_invalid',
            message: 'Invalid Clerk webhook signature',
            request_id: requestId,
          },
        },
        { status: 400 }
      );
    }

    // 3. 解析事件
    let event: { type: string; data: Record<string, unknown>; object: string };
    try {
      event = JSON.parse(rawBody);
    } catch {
      return NextResponse.json(
        {
          error: {
            type: 'invalid_request_error',
            code: 'parameter_invalid',
            message: 'Invalid JSON payload',
            request_id: requestId,
          },
        },
        { status: 400 }
      );
    }

    // Clerk 使用 svix-id 作為事件 ID
    const eventId = req.headers.get('svix-id') || crypto.randomUUID();

    console.log(`[${requestId}] Clerk webhook: type=${event.type} id=${eventId}`);

    // 4. 分派處理
    const result = await handleClerkEvent(
      eventId,
      event.type,
      event.data || {}
    );

    console.log(`[${requestId}] Clerk result: ${result.status} — ${result.message}`);

    // 5. 回應 200 (Clerk / Svix 要求)
    return NextResponse.json(
      {
        received: true,
        event_id: result.event_id,
        status: result.status,
      },
      { status: 200 }
    );
  } catch (error) {
    // 記錄錯誤但回 200 避免重試風暴
    console.error(`[${requestId}] Clerk webhook processing error:`, error);

    return NextResponse.json(
      {
        received: true,
        error: 'Internal processing error logged',
        request_id: requestId,
      },
      { status: 200 }
    );
  }
}
