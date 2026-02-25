// ============================================================
// POST /api/v1/webhooks/stripe — Stripe Webhook Handler
// 對應: TrustCase_API_Specification.md §9.1
// 對應 BDD: epic_transaction.feature (US-TXN-001, US-TXN-003)
//
// 事件:
//   payment_intent.succeeded  → Milestone → Funded
//   payment_intent.payment_failed → 記錄失敗
//   checkout.session.completed → Checkout 完成確認
//   transfer.created → Milestone → Released
//   account.updated → 同步 Connect 帳戶狀態
//
// 安全: Stripe-Signature HMAC-SHA256 + 5min replay protection
// Step 6: 業務邏輯已填入 ✅
// ============================================================

import { NextRequest, NextResponse } from 'next/server';
import { createHmac, timingSafeEqual } from 'crypto';
import { config } from '@/lib/config';
import { MilestoneService } from '@/services/milestone.service';
import { AuditService } from '@/services/audit.service';

// 冪等性: event ID dedup
const processedEventIds = new Set<string>();

function verifyStripeSignature(rawBody: string, sigHeader: string | null): boolean {
  const secret = config.stripe.webhookSecret;
  if (!secret) {
    console.warn('[Webhook] STRIPE_WEBHOOK_SECRET not set — skipping verification');
    return true;
  }
  if (!sigHeader) return false;

  const elements = sigHeader.split(',');
  let timestamp = '';
  const sigs: string[] = [];
  for (const el of elements) {
    const [k, v] = el.split('=', 2);
    if (k === 't') timestamp = v;
    else if (k === 'v1') sigs.push(v);
  }
  if (!timestamp || !sigs.length) return false;

  if (Math.abs(Math.floor(Date.now() / 1000) - parseInt(timestamp, 10)) > 300) return false;

  const expected = createHmac('sha256', secret).update(`${timestamp}.${rawBody}`, 'utf8').digest('hex');
  return sigs.some((sig) => {
    try {
      const a = Buffer.from(sig, 'hex');
      const b = Buffer.from(expected, 'hex');
      return a.length === b.length && timingSafeEqual(a, b);
    } catch { return false; }
  });
}

// ── 業務邏輯處理器 ─────────────────────────────────────────

interface StripeEventObject {
  id?: string;
  metadata?: Record<string, string>;
  amount?: number;
  currency?: string;
  status?: string;
  payment_intent?: string;
  [key: string]: unknown;
}

async function handlePaymentIntentSucceeded(
  obj: StripeEventObject,
  requestId: string
): Promise<void> {
  const milestoneId = obj.metadata?.milestone_id;
  const projectId = obj.metadata?.project_id;
  const paymentIntentId = obj.id || '';

  if (!milestoneId) {
    console.warn(`[${requestId}] payment_intent.succeeded missing milestone_id in metadata`);
    return;
  }

  console.log(`[${requestId}] ✅ Payment succeeded: milestone=${milestoneId} pi=${paymentIntentId}`);

  try {
    await MilestoneService.markFunded(milestoneId, paymentIntentId);
    console.log(`[${requestId}] Milestone ${milestoneId} → funded`);
  } catch (err) {
    // 狀態可能已經是 funded（重複 webhook），記錄但不拋錯
    console.error(`[${requestId}] Failed to mark funded: ${(err as Error).message}`);
    await AuditService.logAction(projectId || 'unknown', 'system', 'milestone_funded', {
      milestone_id: milestoneId,
      error: (err as Error).message,
      stripe_payment_intent_id: paymentIntentId,
      webhook_status: 'error_logged',
    });
  }
}

async function handlePaymentIntentFailed(
  obj: StripeEventObject,
  requestId: string
): Promise<void> {
  const milestoneId = obj.metadata?.milestone_id;
  const projectId = obj.metadata?.project_id;
  const paymentIntentId = obj.id || '';
  const failureMessage = (obj as any).last_payment_error?.message || 'Unknown failure';

  console.warn(`[${requestId}] ❌ Payment failed: milestone=${milestoneId} reason=${failureMessage}`);

  await AuditService.logAction(projectId || 'unknown', 'system', 'payment_failed', {
    milestone_id: milestoneId || 'unknown',
    stripe_payment_intent_id: paymentIntentId,
    failure_reason: failureMessage,
    amount: obj.amount,
    currency: obj.currency,
  });
}

async function handleCheckoutSessionCompleted(
  obj: StripeEventObject,
  requestId: string
): Promise<void> {
  const milestoneId = obj.metadata?.milestone_id;
  const sessionId = obj.id || '';
  const paymentIntentId = (obj.payment_intent as string) || '';

  console.log(`[${requestId}] 🛒 Checkout completed: session=${sessionId} milestone=${milestoneId}`);

  // Checkout 完成後 payment_intent.succeeded 會接著來
  // 這裡只做記錄，不改狀態（避免 race condition）
  if (milestoneId) {
    await AuditService.logAction(
      obj.metadata?.project_id || 'unknown',
      'system',
      'checkout_initiated',
      {
        milestone_id: milestoneId,
        stripe_session_id: sessionId,
        stripe_payment_intent_id: paymentIntentId,
        checkout_status: 'completed',
      }
    );
  }
}

async function handleTransferCreated(
  obj: StripeEventObject,
  requestId: string
): Promise<void> {
  const milestoneId = obj.metadata?.milestone_id;
  const projectId = obj.metadata?.project_id;
  const transferId = obj.id || '';

  if (!milestoneId) {
    console.warn(`[${requestId}] transfer.created missing milestone_id in metadata`);
    return;
  }

  console.log(`[${requestId}] 💸 Transfer created: milestone=${milestoneId} transfer=${transferId}`);

  try {
    await MilestoneService.markReleased(milestoneId, transferId);
    console.log(`[${requestId}] Milestone ${milestoneId} → released`);
  } catch (err) {
    console.error(`[${requestId}] Failed to mark released: ${(err as Error).message}`);
    await AuditService.logAction(projectId || 'unknown', 'system', 'payment_released', {
      milestone_id: milestoneId,
      error: (err as Error).message,
      stripe_transfer_id: transferId,
      webhook_status: 'error_logged',
    });
  }
}

async function handleAccountUpdated(
  obj: StripeEventObject,
  requestId: string
): Promise<void> {
  const accountId = obj.id || '';
  const chargesEnabled = (obj as any).charges_enabled;
  const payoutsEnabled = (obj as any).payouts_enabled;

  console.log(
    `[${requestId}] 👤 Connect account updated: ${accountId} ` +
    `charges=${chargesEnabled} payouts=${payoutsEnabled}`
  );

  // Phase 0: Log only
  // Phase 1: 更新 user.stripe_account_status，若 charges+payouts 皆 true → 帳戶可用
}

// ── 主處理器 ────────────────────────────────────────────────

export async function POST(req: NextRequest): Promise<NextResponse> {
  const requestId = req.headers.get('x-request-id') || crypto.randomUUID();

  try {
    const rawBody = await req.text();
    if (!verifyStripeSignature(rawBody, req.headers.get('stripe-signature'))) {
      return NextResponse.json(
        { error: { type: 'invalid_request_error', code: 'webhook_signature_invalid', message: 'Invalid Stripe signature', request_id: requestId } },
        { status: 400 }
      );
    }

    const event = JSON.parse(rawBody) as {
      id: string;
      type: string;
      data: { object: StripeEventObject };
    };

    // 冪等
    if (processedEventIds.has(event.id)) {
      return NextResponse.json({ received: true, event_id: event.id, status: 'skipped' });
    }

    console.log(`[${requestId}] Stripe webhook: ${event.type} id=${event.id}`);

    // ── 業務邏輯分發 ──
    const obj = event.data.object;

    switch (event.type) {
      case 'payment_intent.succeeded':
        await handlePaymentIntentSucceeded(obj, requestId);
        break;

      case 'payment_intent.payment_failed':
        await handlePaymentIntentFailed(obj, requestId);
        break;

      case 'checkout.session.completed':
        await handleCheckoutSessionCompleted(obj, requestId);
        break;

      case 'transfer.created':
        await handleTransferCreated(obj, requestId);
        break;

      case 'account.updated':
        await handleAccountUpdated(obj, requestId);
        break;

      default:
        console.log(`[${requestId}] Unhandled Stripe event: ${event.type}`);
    }

    processedEventIds.add(event.id);
    return NextResponse.json({ received: true, event_id: event.id, status: 'processed' });

  } catch (error) {
    console.error(`[${requestId}] Stripe webhook error:`, error);
    return NextResponse.json({ received: true, error: 'Processing error logged', request_id: requestId });
  }
}

export const _testHelpers = {
  clearProcessed: () => processedEventIds.clear(),
  getProcessedCount: () => processedEventIds.size,
};
