// ============================================================
// TrustCase - Webhook Route Integration Tests
//
// 對應 WBS:  9.2.2 Webhook 測試
// 對應 BDD:  epic_transaction.feature
//   - Scenario: Stripe 付款成功後里程碑狀態更新
//   - Scenario: Webhook 重複接收
//
// 測試策略:
//   使用 NextRequest 模擬 HTTP 請求至 route handler
//   驗證回應格式、狀態碼、簽名驗證行為
// ============================================================

import { NextRequest } from 'next/server';
import { createHmac } from 'crypto';
import { _clearWebhookStores } from '@/services/webhook.service';

// ── Dynamic import route handlers ───────────────────────────
// Next.js route handler export: POST function

let stripeHandler: (req: NextRequest) => Promise<Response>;
let clerkHandler: (req: NextRequest) => Promise<Response>;

beforeAll(async () => {
  const stripeRoute = await import('@/app/api/v1/webhooks/stripe/route');
  const clerkRoute = await import('@/app/api/v1/webhooks/clerk/route');
  stripeHandler = stripeRoute.POST;
  clerkHandler = clerkRoute.POST;
});

beforeEach(() => {
  _clearWebhookStores();
});

// ── Helpers ─────────────────────────────────────────────────

function createStripeRequest(
  body: Record<string, unknown>,
  options?: { signature?: string; requestId?: string }
): NextRequest {
  const rawBody = JSON.stringify(body);
  const headers: Record<string, string> = {
    'content-type': 'application/json',
  };

  if (options?.signature !== undefined) {
    headers['stripe-signature'] = options.signature;
  }
  if (options?.requestId) {
    headers['x-request-id'] = options.requestId;
  }

  return new NextRequest('http://localhost:3000/api/v1/webhooks/stripe', {
    method: 'POST',
    headers,
    body: rawBody,
  });
}

function createClerkRequest(
  body: Record<string, unknown>,
  options?: { svixId?: string; svixTimestamp?: string; svixSignature?: string; requestId?: string }
): NextRequest {
  const rawBody = JSON.stringify(body);
  const headers: Record<string, string> = {
    'content-type': 'application/json',
  };

  if (options?.svixId) headers['svix-id'] = options.svixId;
  if (options?.svixTimestamp) headers['svix-timestamp'] = options.svixTimestamp;
  if (options?.svixSignature) headers['svix-signature'] = options.svixSignature;
  if (options?.requestId) headers['x-request-id'] = options.requestId;

  return new NextRequest('http://localhost:3000/api/v1/webhooks/clerk', {
    method: 'POST',
    headers,
    body: rawBody,
  });
}

// ═══════════════════════════════════════════════════════════
// 1. Stripe Route Handler
// ═══════════════════════════════════════════════════════════

describe('POST /api/v1/webhooks/stripe', () => {
  const validStripeEvent = {
    id: 'evt_route_test_001',
    type: 'payment_intent.succeeded',
    data: {
      object: {
        id: 'pi_route_test',
        amount: 100000,
        currency: 'usd',
        status: 'succeeded',
        metadata: {
          milestone_id: 'mile_route_test',
          project_id: 'proj_route_test',
        },
      },
    },
  };

  test('TC-WH-RT-STRIPE-001: 成功處理有效事件', async () => {
    // Arrange
    // 開發環境無 STRIPE_WEBHOOK_SECRET → 簽名驗證 bypass
    const req = createStripeRequest(validStripeEvent, {
      requestId: 'req_test_001',
    });

    // Act
    const res = await stripeHandler(req);
    const json = await res.json();

    // Assert
    expect(res.status).toBe(200);
    expect(json.received).toBe(true);
    expect(json.event_id).toBe('evt_route_test_001');
    expect(json.status).toBe('processed');
  });

  test('TC-WH-RT-STRIPE-002: 重複事件回應仍為 200 (冪等)', async () => {
    // 對應 BDD: Scenario: Webhook 重複接收
    // Then 系統應忽略重複的 webhook

    // First request
    const req1 = createStripeRequest(validStripeEvent);
    const res1 = await stripeHandler(req1);
    const json1 = await res1.json();
    expect(json1.status).toBe('processed');

    // Duplicate request
    const req2 = createStripeRequest(validStripeEvent);
    const res2 = await stripeHandler(req2);
    const json2 = await res2.json();

    // Assert — 仍回 200 但 status 為 skipped
    expect(res2.status).toBe(200);
    expect(json2.received).toBe(true);
    expect(json2.status).toBe('skipped');
  });

  test('TC-WH-RT-STRIPE-003: 無效 JSON 回傳 400', async () => {
    const req = new NextRequest('http://localhost:3000/api/v1/webhooks/stripe', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: 'not-valid-json{{{',
    });

    const res = await stripeHandler(req);
    const json = await res.json();

    expect(res.status).toBe(400);
    expect(json.error.code).toBe('parameter_invalid');
  });

  test('TC-WH-RT-STRIPE-004: 各種事件類型皆回 200', async () => {
    const eventTypes = [
      'payment_intent.succeeded',
      'payment_intent.payment_failed',
      'checkout.session.completed',
      'transfer.created',
      'account.updated',
      'some.unknown.event',
    ];

    for (let i = 0; i < eventTypes.length; i++) {
      const event = {
        id: `evt_multi_${i}`,
        type: eventTypes[i],
        data: {
          object: { id: `obj_${i}`, amount: 100, currency: 'usd', metadata: {} },
        },
      };

      const req = createStripeRequest(event);
      const res = await stripeHandler(req);

      expect(res.status).toBe(200);
    }
  });

  test('TC-WH-RT-STRIPE-005: 自動生成 request ID', async () => {
    // 不帶 x-request-id header
    const req = createStripeRequest(validStripeEvent);
    const res = await stripeHandler(req);

    // 應仍然成功 (handler 會自動生成 UUID)
    expect(res.status).toBe(200);
  });

  test('TC-WH-RT-STRIPE-006: 空 body 安全處理', async () => {
    const req = new NextRequest('http://localhost:3000/api/v1/webhooks/stripe', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: '',
    });

    const res = await stripeHandler(req);
    // 空 body 不是有效 JSON → 400 或 200 (取決於 parse 邏輯)
    expect([200, 400]).toContain(res.status);
  });
});

// ═══════════════════════════════════════════════════════════
// 2. Clerk Route Handler
// ═══════════════════════════════════════════════════════════

describe('POST /api/v1/webhooks/clerk', () => {
  const validClerkEvent = {
    type: 'user.created',
    object: 'event',
    data: {
      id: 'clerk_route_user_001',
      email_addresses: [
        { email_address: 'route@test.com', id: 'em_1', verification: { status: 'verified' } },
      ],
      first_name: 'Route',
      last_name: 'Test',
      image_url: null,
      created_at: Date.now(),
      updated_at: Date.now(),
    },
  };

  test('TC-WH-RT-CLERK-001: 成功處理有效事件', async () => {
    // 開發環境無 CLERK_WEBHOOK_SECRET → 簽名驗證 bypass
    const req = createClerkRequest(validClerkEvent, {
      svixId: 'msg_route_001',
      svixTimestamp: String(Math.floor(Date.now() / 1000)),
      svixSignature: 'v1,bypass',
      requestId: 'req_clerk_001',
    });

    const res = await clerkHandler(req);
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(json.received).toBe(true);
    expect(json.status).toBe('processed');
  });

  test('TC-WH-RT-CLERK-002: user.updated 事件處理', async () => {
    const event = {
      ...validClerkEvent,
      type: 'user.updated',
    };

    const req = createClerkRequest(event, {
      svixId: 'msg_route_upd',
      svixTimestamp: String(Math.floor(Date.now() / 1000)),
      svixSignature: 'v1,bypass',
    });

    const res = await clerkHandler(req);
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(json.status).toBe('processed');
  });

  test('TC-WH-RT-CLERK-003: user.deleted 事件處理', async () => {
    const event = {
      type: 'user.deleted',
      object: 'event',
      data: { id: 'clerk_del_route', deleted: true },
    };

    const req = createClerkRequest(event, {
      svixId: 'msg_route_del',
      svixTimestamp: String(Math.floor(Date.now() / 1000)),
      svixSignature: 'v1,bypass',
    });

    const res = await clerkHandler(req);
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(json.status).toBe('processed');
  });

  test('TC-WH-RT-CLERK-004: session.created 事件處理', async () => {
    const event = {
      type: 'session.created',
      object: 'event',
      data: { user_id: 'clerk_session_user', status: 'active' },
    };

    const req = createClerkRequest(event, {
      svixId: 'msg_route_sess',
      svixTimestamp: String(Math.floor(Date.now() / 1000)),
      svixSignature: 'v1,bypass',
    });

    const res = await clerkHandler(req);
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(json.status).toBe('processed');
  });

  test('TC-WH-RT-CLERK-005: 重複事件冪等處理', async () => {
    const svixId = 'msg_idem_route';

    const req1 = createClerkRequest(validClerkEvent, {
      svixId,
      svixTimestamp: String(Math.floor(Date.now() / 1000)),
      svixSignature: 'v1,bypass',
    });
    const res1 = await clerkHandler(req1);
    const json1 = await res1.json();
    expect(json1.status).toBe('processed');

    const req2 = createClerkRequest(validClerkEvent, {
      svixId,
      svixTimestamp: String(Math.floor(Date.now() / 1000)),
      svixSignature: 'v1,bypass',
    });
    const res2 = await clerkHandler(req2);
    const json2 = await res2.json();

    expect(res2.status).toBe(200);
    expect(json2.status).toBe('skipped');
  });

  test('TC-WH-RT-CLERK-006: 無效 JSON 回傳 400', async () => {
    const req = new NextRequest('http://localhost:3000/api/v1/webhooks/clerk', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'svix-id': 'msg_bad',
        'svix-timestamp': String(Math.floor(Date.now() / 1000)),
        'svix-signature': 'v1,bypass',
      },
      body: '{{invalid json',
    });

    const res = await clerkHandler(req);
    const json = await res.json();

    expect(res.status).toBe(400);
    expect(json.error.code).toBe('parameter_invalid');
  });

  test('TC-WH-RT-CLERK-007: svix-id 用作事件 ID', async () => {
    const customSvixId = 'msg_custom_id_12345';
    const req = createClerkRequest(validClerkEvent, {
      svixId: customSvixId,
      svixTimestamp: String(Math.floor(Date.now() / 1000)),
      svixSignature: 'v1,bypass',
    });

    const res = await clerkHandler(req);
    const json = await res.json();

    expect(json.event_id).toBe(customSvixId);
  });
});

// ═══════════════════════════════════════════════════════════
// 3. Error Resilience
// ═══════════════════════════════════════════════════════════

describe('Webhook Error Resilience', () => {
  test('TC-WH-RT-ERR-001: Stripe handler 不應回傳 5xx', async () => {
    // 即使處理邏輯出錯，也應回傳 200 避免重試風暴
    // 這裡用有效 JSON 但不含 id 欄位測試
    const event = { type: 'payment_intent.succeeded', data: { object: {} } };
    const req = createStripeRequest(event);

    const res = await stripeHandler(req);

    // 應為 200 (容錯) 或 400 (缺欄位)，絕不應為 5xx
    expect(res.status).toBeLessThan(500);
  });

  test('TC-WH-RT-ERR-002: Clerk handler 不應回傳 5xx', async () => {
    const event = { type: 'user.created', data: {} };
    const req = createClerkRequest(event, {
      svixId: 'msg_err',
      svixTimestamp: String(Math.floor(Date.now() / 1000)),
      svixSignature: 'v1,bypass',
    });

    const res = await clerkHandler(req);

    expect(res.status).toBeLessThan(500);
  });
});
