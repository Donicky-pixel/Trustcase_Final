// ============================================================
// POST /api/v1/webhooks/newebpay — 藍新金流 Webhook
// 對應: TrustCase_API_Specification.md §9
//
// 驗證: SHA256(HashKey + TradeInfo + HashIV)
// Step 6: 業務邏輯已填入 ✅
//
// 流程:
//   1. 驗簽 → 2. 解密 TradeInfo → 3. 取出 milestone_id
//   → 4. 依 Status 更新 milestone 狀態
// ============================================================

import { NextRequest, NextResponse } from 'next/server';
import { createHash, createDecipheriv } from 'crypto';
import { config } from '@/lib/config';
import { MilestoneService } from '@/services/milestone.service';
import { AuditService } from '@/services/audit.service';

const processedIds = new Set<string>();

function verifyNewebPaySignature(tradeInfo: string, tradeSha: string): boolean {
  const { hashKey, hashIV } = config.newebpay;
  if (!hashKey || !hashIV) {
    console.warn('[Webhook] NewebPay keys not set — skipping verification');
    return true;
  }

  const raw = `HashKey=${hashKey}&${tradeInfo}&HashIV=${hashIV}`;
  const expected = createHash('sha256').update(raw).digest('hex').toUpperCase();
  return expected === tradeSha;
}

/**
 * 解密 TradeInfo (AES-256-CBC)
 * Phase 0: Mock — 直接從 metadata 解析
 * Phase 1: 真正的 AES 解密
 */
function decryptTradeInfo(tradeInfo: string): Record<string, string> {
  const { hashKey, hashIV } = config.newebpay;

  if (!hashKey || !hashIV) {
    // Phase 0: 嘗試 JSON parse（測試用）
    try { return JSON.parse(tradeInfo); } catch { return {}; }
  }

  try {
    const decipher = createDecipheriv(
      'aes-256-cbc',
      hashKey.padEnd(32, ' ').slice(0, 32),
      hashIV.padEnd(16, ' ').slice(0, 16)
    );
    decipher.setAutoPadding(true);
    let decrypted = decipher.update(tradeInfo, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    return JSON.parse(decrypted);
  } catch (err) {
    console.error('[Webhook] NewebPay TradeInfo decrypt failed:', err);
    // Phase 0 fallback
    try { return JSON.parse(tradeInfo); } catch { return {}; }
  }
}

export async function POST(req: NextRequest): Promise<NextResponse> {
  const requestId = req.headers.get('x-request-id') || crypto.randomUUID();

  try {
    const formData = await req.formData().catch(() => null);
    const body = formData
      ? Object.fromEntries(formData.entries())
      : await req.json().catch(() => ({}));

    const tradeInfo = (body.TradeInfo || body.tradeInfo || '') as string;
    const tradeSha = (body.TradeSha || body.tradeSha || '') as string;
    const status = (body.Status || body.status || '') as string;

    if (!verifyNewebPaySignature(tradeInfo, tradeSha)) {
      return NextResponse.json(
        { error: { type: 'invalid_request_error', code: 'webhook_signature_invalid', message: 'Invalid NewebPay signature', request_id: requestId } },
        { status: 400 }
      );
    }

    const eventKey = `newebpay_${tradeSha.slice(0, 16)}`;
    if (processedIds.has(eventKey)) {
      return NextResponse.json({ received: true, status: 'skipped' });
    }

    console.log(`[${requestId}] NewebPay webhook: status=${status}`);

    // ── Step 6: 解密並處理業務邏輯 ──
    const decrypted = decryptTradeInfo(tradeInfo);
    const milestoneId = decrypted.milestone_id || decrypted.MerchantOrderNo || '';
    const projectId = decrypted.project_id || '';
    const tradeNo = decrypted.TradeNo || decrypted.MerchantOrderNo || '';

    if (status === 'SUCCESS' && milestoneId) {
      // 付款成功 → milestone → funded
      try {
        await MilestoneService.markFunded(milestoneId, `newebpay_${tradeNo}`);
        console.log(`[${requestId}] ✅ NewebPay payment succeeded: milestone=${milestoneId} → funded`);
      } catch (err) {
        console.error(`[${requestId}] Failed to mark funded: ${(err as Error).message}`);
        await AuditService.logAction(projectId || 'unknown', 'system', 'milestone_funded', {
          milestone_id: milestoneId,
          error: (err as Error).message,
          newebpay_trade_no: tradeNo,
          webhook_status: 'error_logged',
        });
      }
    } else if (milestoneId) {
      // 付款失敗
      console.warn(`[${requestId}] ❌ NewebPay payment failed: status=${status} milestone=${milestoneId}`);
      await AuditService.logAction(projectId || 'unknown', 'system', 'payment_failed', {
        milestone_id: milestoneId,
        newebpay_status: status,
        newebpay_trade_no: tradeNo,
      });
    }

    processedIds.add(eventKey);
    return NextResponse.json({ received: true, status: 'processed' });

  } catch (error) {
    console.error(`[${requestId}] NewebPay webhook error:`, error);
    return NextResponse.json({ received: true, error: 'Processing error logged' });
  }
}
