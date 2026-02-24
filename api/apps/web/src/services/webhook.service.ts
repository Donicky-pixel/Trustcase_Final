// ============================================================
// TrustCase - Webhook Service (Phase 0: Skeleton + Logging)
//
// 對應文件: TrustCase_API_Specification.md §9 Webhook 事件
// 對應架構: TrustCase_Architecture.md §3.4 旅程 2 (Webhook 處理)
// 對應 WBS: 6.2.4 Stripe Webhook 處理, 4.2.1 Clerk Webhook 處理
//
// Phase 0: 事件接收 + 日誌記錄 + in-memory 狀態更新
// Phase 1: 整合 Prisma DB + AuditService + Resend 通知
// ============================================================

import { createHmac, timingSafeEqual } from 'crypto';
import { config } from '../lib/config';

// ── Types ───────────────────────────────────────────────────

export interface WebhookEvent {
  id: string;
  type: string;
  data: Record<string, unknown>;
  created: number;           // Unix timestamp
  source: 'stripe' | 'clerk';
}

export interface WebhookProcessResult {
  event_id: string;
  event_type: string;
  status: 'processed' | 'skipped' | 'error';
  message?: string;
}

// ── Stripe Event Types ──────────────────────────────────────

export type StripeEventType =
  | 'payment_intent.succeeded'
  | 'payment_intent.payment_failed'
  | 'checkout.session.completed'
  | 'transfer.created'
  | 'account.updated';

export interface StripePaymentIntentData {
  id: string;                // pi_xxx
  amount: number;            // in cents
  currency: string;
  status: string;
  metadata?: {
    milestone_id?: string;
    project_id?: string;
    user_id?: string;
  };
}

export interface StripeTransferData {
  id: string;                // tr_xxx
  amount: number;
  currency: string;
  destination: string;       // Stripe Connect account ID
  metadata?: {
    milestone_id?: string;
    project_id?: string;
  };
}

export interface StripeCheckoutSessionData {
  id: string;                // cs_xxx
  payment_intent: string;    // pi_xxx
  payment_status: string;
  metadata?: {
    milestone_id?: string;
    project_id?: string;
    user_id?: string;
  };
}

// ── Clerk Event Types ───────────────────────────────────────

export type ClerkEventType =
  | 'user.created'
  | 'user.updated'
  | 'user.deleted'
  | 'session.created';

export interface ClerkUserData {
  id: string;
  email_addresses: Array<{
    email_address: string;
    id: string;
    verification: { status: string };
  }>;
  first_name: string | null;
  last_name: string | null;
  image_url: string | null;
  external_accounts?: Array<{
    provider: string;
    email_address: string;
    username: string | null;
  }>;
  created_at: number;
  updated_at: number;
}

// ── In-Memory Event Log (Phase 0) ──────────────────────────

interface EventLogEntry {
  id: string;
  source: 'stripe' | 'clerk';
  type: string;
  data: Record<string, unknown>;
  result: WebhookProcessResult;
  received_at: string;
}

const eventLog: EventLogEntry[] = [];
const processedEventIds = new Set<string>(); // 冪等性保護

// ── Stripe Signature Verification ───────────────────────────

/**
 * 驗證 Stripe Webhook 簽名
 *
 * Stripe 簽名格式:
 *   Stripe-Signature: t=<timestamp>,v1=<signature>[,v1=<signature>...]
 *
 * 簽名計算:
 *   HMAC-SHA256(secret, "<timestamp>.<rawBody>")
 *
 * Phase 1: 使用 stripe.webhooks.constructEvent()
 */
export function verifyStripeSignature(
  rawBody: string,
  signatureHeader: string | null
): boolean {
  const secret = config.stripe.webhookSecret;

  // 開發環境無 secret → 跳過驗證
  if (!secret) {
    console.warn('[Webhook] STRIPE_WEBHOOK_SECRET not set — skipping verification');
    return true;
  }

  if (!signatureHeader) return false;

  // 解析 header
  const elements = signatureHeader.split(',');
  const sigMap = new Map<string, string>();
  for (const el of elements) {
    const [key, value] = el.split('=', 2);
    if (key && value) {
      // t= 只有一個，v1= 可能多個
      if (key === 't') {
        sigMap.set('t', value);
      } else if (key === 'v1') {
        // 收集所有 v1 簽名
        const existing = sigMap.get('v1_list');
        sigMap.set('v1_list', existing ? `${existing},${value}` : value);
      }
    }
  }

  const timestamp = sigMap.get('t');
  const sigList = sigMap.get('v1_list');
  if (!timestamp || !sigList) return false;

  // 檢查 timestamp (容許 5 分鐘差距)
  const ts = parseInt(timestamp, 10);
  const now = Math.floor(Date.now() / 1000);
  if (Math.abs(now - ts) > 300) return false;

  // 計算預期簽名
  const payload = `${timestamp}.${rawBody}`;
  const expectedSig = createHmac('sha256', secret)
    .update(payload, 'utf8')
    .digest('hex');

  // 比對任一 v1 簽名
  const signatures = sigList.split(',');
  for (const sig of signatures) {
    try {
      const sigBuf = Buffer.from(sig, 'hex');
      const expectedBuf = Buffer.from(expectedSig, 'hex');
      if (
        sigBuf.length === expectedBuf.length &&
        timingSafeEqual(sigBuf, expectedBuf)
      ) {
        return true;
      }
    } catch {
      continue;
    }
  }

  return false;
}

// ── Clerk Signature Verification ────────────────────────────

/**
 * 驗證 Clerk Webhook 簽名 (Svix)
 *
 * Headers:
 *   svix-id, svix-timestamp, svix-signature
 *
 * 簽名計算:
 *   HMAC-SHA256(base64decode(whsec_<key>), "<svix-id>.<timestamp>.<body>")
 *
 * Phase 1: 使用 svix 套件 Webhook.verify()
 */
export function verifyClerkSignature(
  headers: Headers,
  rawBody: string
): boolean {
  const secret = config.clerk.webhookSecret;

  if (!secret) {
    console.warn('[Webhook] CLERK_WEBHOOK_SECRET not set — skipping verification');
    return true;
  }

  const svixId = headers.get('svix-id');
  const svixTimestamp = headers.get('svix-timestamp');
  const svixSignature = headers.get('svix-signature');

  if (!svixId || !svixTimestamp || !svixSignature) return false;

  // Replay protection (5 min window)
  const ts = parseInt(svixTimestamp, 10);
  const now = Math.floor(Date.now() / 1000);
  if (Math.abs(now - ts) > 300) return false;

  // 簽名計算
  const signPayload = `${svixId}.${svixTimestamp}.${rawBody}`;
  const secretBytes = Buffer.from(
    secret.startsWith('whsec_') ? secret.slice(6) : secret,
    'base64'
  );

  const expectedSig = createHmac('sha256', secretBytes)
    .update(signPayload)
    .digest('base64');

  // 比對簽名 (支援 "v1,<sig1> v1,<sig2>" 格式)
  const signatures = svixSignature.split(' ');
  for (const sig of signatures) {
    const sigValue = sig.startsWith('v1,') ? sig.slice(3) : sig;
    try {
      const sigBuf = Buffer.from(sigValue, 'base64');
      const expectedBuf = Buffer.from(expectedSig, 'base64');
      if (
        sigBuf.length === expectedBuf.length &&
        timingSafeEqual(sigBuf, expectedBuf)
      ) {
        return true;
      }
    } catch {
      continue;
    }
  }

  return false;
}

// ═══════════════════════════════════════════════════════════
// Stripe Event Handlers
// ═══════════════════════════════════════════════════════════

/**
 * 處理 Stripe Webhook 事件
 *
 * 對應 API Spec §9.1:
 * - payment_intent.succeeded  → 里程碑 → funded
 * - payment_intent.payment_failed → 記錄失敗
 * - checkout.session.completed → 入金流程完成
 * - transfer.created → 里程碑 → released
 * - account.updated → 同步接案者帳戶狀態
 */
export async function handleStripeEvent(
  eventId: string,
  eventType: string,
  data: Record<string, unknown>
): Promise<WebhookProcessResult> {
  // 冪等性: 跳過已處理的事件
  if (processedEventIds.has(eventId)) {
    return {
      event_id: eventId,
      event_type: eventType,
      status: 'skipped',
      message: 'Event already processed (idempotent)',
    };
  }

  let result: WebhookProcessResult;

  switch (eventType) {
    case 'payment_intent.succeeded':
      result = await handlePaymentIntentSucceeded(eventId, data as unknown as StripePaymentIntentData);
      break;

    case 'payment_intent.payment_failed':
      result = await handlePaymentIntentFailed(eventId, data as unknown as StripePaymentIntentData);
      break;

    case 'checkout.session.completed':
      result = await handleCheckoutCompleted(eventId, data as unknown as StripeCheckoutSessionData);
      break;

    case 'transfer.created':
      result = await handleTransferCreated(eventId, data as unknown as StripeTransferData);
      break;

    case 'account.updated':
      result = {
        event_id: eventId,
        event_type: eventType,
        status: 'processed',
        message: 'Account update noted (Phase 1: sync Stripe Connect status)',
      };
      break;

    default:
      result = {
        event_id: eventId,
        event_type: eventType,
        status: 'skipped',
        message: `Unhandled Stripe event type: ${eventType}`,
      };
  }

  // 記錄
  processedEventIds.add(eventId);
  eventLog.push({
    id: eventId,
    source: 'stripe',
    type: eventType,
    data,
    result,
    received_at: new Date().toISOString(),
  });

  return result;
}

/**
 * payment_intent.succeeded
 *
 * 對應 BDD: epic_transaction.feature
 *   Scenario: Stripe 付款成功後里程碑狀態更新
 *   Then 里程碑狀態應變更為 "Funded"
 *   And 審計日誌應記錄「milestone_funded」事件
 *
 * Phase 1:
 *   1. prisma.milestone.update({ status: 'funded' })
 *   2. auditService.logEvent('milestone_funded', ...)
 *   3. resend.send({ to: freelancer, subject: '業主已入金' })
 */
async function handlePaymentIntentSucceeded(
  eventId: string,
  data: StripePaymentIntentData
): Promise<WebhookProcessResult> {
  const milestoneId = data.metadata?.milestone_id;
  const amount = data.amount / 100; // cents → dollars

  console.log(
    `[Stripe] payment_intent.succeeded: pi=${data.id} milestone=${milestoneId} amount=${amount} ${data.currency}`
  );

  // Phase 1:
  // const milestone = await prisma.milestone.findUnique({ where: { id: milestoneId } });
  // if (!milestone) throw new Error('Milestone not found');
  // if (milestone.status !== 'pending') return { skipped: true }; // 冪等
  // await prisma.milestone.update({ where: { id: milestoneId }, data: { status: 'funded' } });
  // await auditService.logEvent(milestone.project_id, userId, 'milestone_funded', { ... });
  // await notificationService.notify(milestone.project.freelancer_id, 'milestone_funded', { ... });

  return {
    event_id: eventId,
    event_type: 'payment_intent.succeeded',
    status: 'processed',
    message: `Milestone ${milestoneId || 'unknown'} funded: $${amount} ${data.currency}`,
  };
}

/**
 * payment_intent.payment_failed
 *
 * 對應 BDD: epic_transaction.feature
 *   Scenario: Stripe 付款失敗
 *   Then 里程碑狀態應維持 "Pending"
 */
async function handlePaymentIntentFailed(
  eventId: string,
  data: StripePaymentIntentData
): Promise<WebhookProcessResult> {
  const milestoneId = data.metadata?.milestone_id;

  console.log(
    `[Stripe] payment_intent.payment_failed: pi=${data.id} milestone=${milestoneId}`
  );

  // Phase 1:
  // await auditService.logEvent(..., 'payment_failed', { pi: data.id, reason: data.last_payment_error });
  // await notificationService.notify(userId, 'payment_failed', { ... });

  return {
    event_id: eventId,
    event_type: 'payment_intent.payment_failed',
    status: 'processed',
    message: `Payment failed for milestone ${milestoneId || 'unknown'}`,
  };
}

/**
 * checkout.session.completed
 *
 * Stripe Checkout 完成 → 關聯 payment_intent 已成功
 * 此事件在 Checkout 模式下先於 payment_intent.succeeded 觸發
 */
async function handleCheckoutCompleted(
  eventId: string,
  data: StripeCheckoutSessionData
): Promise<WebhookProcessResult> {
  const milestoneId = data.metadata?.milestone_id;

  console.log(
    `[Stripe] checkout.session.completed: cs=${data.id} pi=${data.payment_intent} milestone=${milestoneId}`
  );

  return {
    event_id: eventId,
    event_type: 'checkout.session.completed',
    status: 'processed',
    message: `Checkout completed for milestone ${milestoneId || 'unknown'}`,
  };
}

/**
 * transfer.created
 *
 * 對應 BDD: epic_transaction.feature
 *   Scenario: Stripe Transfer 成功完成
 *   Then 里程碑狀態應變更為 "Released"
 *   And 審計日誌應記錄「payment_released」事件
 *
 * Phase 1:
 *   1. prisma.milestone.update({ status: 'released' })
 *   2. auditService.logEvent('payment_released', { transfer_id: data.id })
 *   3. 檢查所有里程碑是否 released → 專案 → completed
 */
async function handleTransferCreated(
  eventId: string,
  data: StripeTransferData
): Promise<WebhookProcessResult> {
  const milestoneId = data.metadata?.milestone_id;
  const amount = data.amount / 100;

  console.log(
    `[Stripe] transfer.created: tr=${data.id} milestone=${milestoneId} amount=${amount}`
  );

  // Phase 1:
  // await prisma.milestone.update({ where: { id: milestoneId }, data: { status: 'released' } });
  // await auditService.logEvent(..., 'payment_released', { transfer_id: data.id, amount });
  // Check if all milestones released → project completed

  return {
    event_id: eventId,
    event_type: 'transfer.created',
    status: 'processed',
    message: `Transfer $${amount} to ${data.destination} for milestone ${milestoneId || 'unknown'}`,
  };
}

// ═══════════════════════════════════════════════════════════
// Clerk Event Handlers
// ═══════════════════════════════════════════════════════════

/**
 * 處理 Clerk Webhook 事件
 *
 * 對應 API Spec §9.2:
 * - user.created   → 建立本地使用者記錄
 * - user.updated   → 同步使用者資料
 * - user.deleted   → 軟刪除使用者
 * - session.created → 記錄登入事件
 *
 * Phase 0 Note:
 *   因為我們使用自建 JWT 而非 Clerk，此為 Phase 1 預留骨架。
 *   目前僅記錄事件日誌。Phase 1 遷移至 Clerk 後啟用完整邏輯。
 */
export async function handleClerkEvent(
  eventId: string,
  eventType: string,
  data: Record<string, unknown>
): Promise<WebhookProcessResult> {
  // 冪等性
  if (processedEventIds.has(eventId)) {
    return {
      event_id: eventId,
      event_type: eventType,
      status: 'skipped',
      message: 'Event already processed (idempotent)',
    };
  }

  let result: WebhookProcessResult;

  switch (eventType) {
    case 'user.created':
      result = await handleClerkUserCreated(eventId, data as unknown as ClerkUserData);
      break;

    case 'user.updated':
      result = await handleClerkUserUpdated(eventId, data as unknown as ClerkUserData);
      break;

    case 'user.deleted':
      result = await handleClerkUserDeleted(eventId, data);
      break;

    case 'session.created':
      result = {
        event_id: eventId,
        event_type: eventType,
        status: 'processed',
        message: `Session created for user ${data.user_id || 'unknown'} (Phase 1: audit log)`,
      };
      break;

    default:
      result = {
        event_id: eventId,
        event_type: eventType,
        status: 'skipped',
        message: `Unhandled Clerk event type: ${eventType}`,
      };
  }

  processedEventIds.add(eventId);
  eventLog.push({
    id: eventId,
    source: 'clerk',
    type: eventType,
    data,
    result,
    received_at: new Date().toISOString(),
  });

  return result;
}

/**
 * user.created
 *
 * Phase 1:
 *   1. prisma.user.create({ clerkId, email, displayName, ... })
 *   2. 自動偵測 GitHub/LinkedIn external accounts
 */
async function handleClerkUserCreated(
  eventId: string,
  data: ClerkUserData
): Promise<WebhookProcessResult> {
  const email = data.email_addresses?.[0]?.email_address || 'unknown';
  const name = [data.first_name, data.last_name].filter(Boolean).join(' ') || email.split('@')[0];

  console.log(`[Clerk] user.created: clerk_id=${data.id} email=${email} name=${name}`);

  // Phase 1:
  // await prisma.user.create({ data: { clerk_id: data.id, email, display_name: name, ... } });

  return {
    event_id: eventId,
    event_type: 'user.created',
    status: 'processed',
    message: `User created: ${email} (Phase 1: create DB record)`,
  };
}

/**
 * user.updated
 *
 * Phase 1: 同步 email, avatar, external accounts
 */
async function handleClerkUserUpdated(
  eventId: string,
  data: ClerkUserData
): Promise<WebhookProcessResult> {
  const email = data.email_addresses?.[0]?.email_address || 'unknown';

  console.log(`[Clerk] user.updated: clerk_id=${data.id} email=${email}`);

  // Phase 1:
  // const user = await prisma.user.findUnique({ where: { clerk_id: data.id } });
  // if (!user) { auto-create }
  // await prisma.user.update({ ... });

  return {
    event_id: eventId,
    event_type: 'user.updated',
    status: 'processed',
    message: `User updated: ${email} (Phase 1: sync DB)`,
  };
}

/**
 * user.deleted
 *
 * Phase 1: 軟刪除
 */
async function handleClerkUserDeleted(
  eventId: string,
  data: Record<string, unknown>
): Promise<WebhookProcessResult> {
  const clerkId = (data.id || data.user_id || 'unknown') as string;

  console.log(`[Clerk] user.deleted: clerk_id=${clerkId}`);

  // Phase 1:
  // await prisma.user.update({ where: { clerk_id: clerkId }, data: { is_active: false } });

  return {
    event_id: eventId,
    event_type: 'user.deleted',
    status: 'processed',
    message: `User soft-deleted: ${clerkId} (Phase 1: set is_active=false)`,
  };
}

// ── Debug / Testing Helpers ─────────────────────────────────

export function _getEventLog(): EventLogEntry[] {
  return [...eventLog];
}

export function _getProcessedCount(): number {
  return processedEventIds.size;
}

export function _clearWebhookStores(): void {
  eventLog.length = 0;
  processedEventIds.clear();
}
