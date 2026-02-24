// ============================================================
// POST /api/v1/webhooks/stripe — Stripe Webhook Handler
//
// 對應文件: TrustCase_API_Specification.md §9.1 Stripe Webhooks
// 對應架構: TrustCase_Architecture.md §3.4 旅程 2 (Webhook 處理)
// 對應 BDD:  epic_transaction.feature (US-TXN-001, US-TXN-003)
// 對應 WBS:  6.2.4 Stripe Webhook 處理
//
// 事件處理:
//   payment_intent.succeeded     → Milestone → Funded
//   payment_intent.payment_failed → 記錄失敗 + 通知
//   checkout.session.completed   → Checkout 完成
//   transfer.created             → Milestone → Released
//   account.updated              → 同步 Connect 帳戶
//
// 安全:
//   - Stripe-Signature header HMAC-SHA256 驗證
//   - 5 分鐘 replay protection
//   - 冪等性 (event ID dedup)
//
// Phase 1: 使用 stripe.webhooks.constructEvent() 替換手動驗證
// ============================================================

import { NextRequest, NextResponse } from 'next/server';
import {
  verifyStripeSignature,
  handleStripeEvent,
} from '@/services/webhook.service';

// ── Route Handler ───────────────────────────────────────────

export async function POST(req: NextRequest): Promise<NextResponse> {
  const requestId = req.headers.get('x-request-id') || crypto.randomUUID();

  try {
    // 1. 讀取 raw body (簽名驗證需要原始字串)
    const rawBody = await req.text();

    // 2. 驗證 Stripe Webhook 簽名
    const signatureHeader = req.headers.get('stripe-signature');
    const isValid = verifyStripeSignature(rawBody, signatureHeader);

    if (!isValid) {
      console.error(`[${requestId}] Stripe webhook signature verification failed`);
      return NextResponse.json(
        {
          error: {
            type: 'invalid_request_error',
            code: 'webhook_signature_invalid',
            message: 'Invalid Stripe webhook signature',
            request_id: requestId,
          },
        },
        { status: 400 }
      );
    }

    // 3. 解析事件
    let event: { id: string; type: string; data: { object: Record<string, unknown> } };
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

    console.log(`[${requestId}] Stripe webhook: type=${event.type} id=${event.id}`);

    // 4. 分派處理
    const result = await handleStripeEvent(
      event.id,
      event.type,
      event.data?.object || {}
    );

    console.log(`[${requestId}] Stripe result: ${result.status} — ${result.message}`);

    // 5. 回應 200 (Stripe 要求，避免重試)
    return NextResponse.json(
      {
        received: true,
        event_id: result.event_id,
        status: result.status,
      },
      { status: 200 }
    );
  } catch (error) {
    // Webhook 處理失敗不應回 5xx (會觸發 Stripe 重試風暴)
    // 記錄錯誤但仍回 200
    console.error(`[${requestId}] Stripe webhook processing error:`, error);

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
