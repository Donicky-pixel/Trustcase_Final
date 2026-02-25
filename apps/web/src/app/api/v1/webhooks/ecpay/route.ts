// ============================================================
// POST /api/v1/webhooks/ecpay — 綠界 ECPay Webhook
// 對應: TrustCase_API_Specification.md §9
//
// 驗證: CheckMacValue = SHA256(sorted params + HashKey/HashIV)
// Step 6: 業務邏輯已填入 ✅
//
// 流程:
//   1. 驗簽 → 2. 從 CustomField1 取 milestone_id
//   → 3. 依 RtnCode 更新 milestone 狀態
//
// ECPay 回應格式: "1|OK" (成功) / "0|Error" (失敗)
// ============================================================

import { NextRequest, NextResponse } from 'next/server';
import { createHash } from 'crypto';
import { config } from '@/lib/config';
import { MilestoneService } from '@/services/milestone.service';
import { AuditService } from '@/services/audit.service';

const processedIds = new Set<string>();

function verifyECPayCheckMac(params: Record<string, string>): boolean {
  const { hashKey, hashIV } = config.ecpay;
  if (!hashKey || !hashIV) {
    console.warn('[Webhook] ECPay keys not set — skipping verification');
    return true;
  }

  const checkMac = params.CheckMacValue || params.checkmacvalue || '';
  const sorted = Object.keys(params)
    .filter((k) => k !== 'CheckMacValue' && k !== 'checkmacvalue')
    .sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()));

  let raw = `HashKey=${hashKey}`;
  for (const k of sorted) raw += `&${k}=${params[k]}`;
  raw += `&HashIV=${hashIV}`;

  const encoded = encodeURIComponent(raw).toLowerCase()
    .replace(/%2d/g, '-').replace(/%5f/g, '_').replace(/%2e/g, '.')
    .replace(/%21/g, '!').replace(/%2a/g, '*').replace(/%28/g, '(')
    .replace(/%29/g, ')').replace(/%20/g, '+');

  const expected = createHash('sha256').update(encoded).digest('hex').toUpperCase();
  return expected === checkMac.toUpperCase();
}

export async function POST(req: NextRequest): Promise<NextResponse> {
  const requestId = req.headers.get('x-request-id') || crypto.randomUUID();

  try {
    const formData = await req.formData().catch(() => null);
    const params: Record<string, string> = {};

    if (formData) {
      formData.forEach((v, k) => { params[k] = String(v); });
    } else {
      const json = await req.json().catch(() => ({}));
      Object.assign(params, json);
    }

    if (!verifyECPayCheckMac(params)) {
      return NextResponse.json(
        { error: { type: 'invalid_request_error', code: 'webhook_signature_invalid', message: 'Invalid ECPay CheckMacValue', request_id: requestId } },
        { status: 400 }
      );
    }

    const tradeNo = params.MerchantTradeNo || '';
    if (processedIds.has(tradeNo)) {
      return new NextResponse('1|OK', { status: 200, headers: { 'Content-Type': 'text/plain' } });
    }

    console.log(`[${requestId}] ECPay webhook: RtnCode=${params.RtnCode} TradeNo=${tradeNo}`);

    // ── Step 6: 業務邏輯 ──
    // ECPay CustomField 慣例:
    //   CustomField1 = milestone_id
    //   CustomField2 = project_id
    const milestoneId = params.CustomField1 || '';
    const projectId = params.CustomField2 || '';
    const rtnCode = params.RtnCode || '';
    const tradeAmount = parseInt(params.TradeAmt || '0', 10);

    if (rtnCode === '1' && milestoneId) {
      // RtnCode=1 代表付款成功
      try {
        await MilestoneService.markFunded(milestoneId, `ecpay_${tradeNo}`);
        console.log(`[${requestId}] ✅ ECPay payment succeeded: milestone=${milestoneId} → funded`);
      } catch (err) {
        console.error(`[${requestId}] Failed to mark funded: ${(err as Error).message}`);
        await AuditService.logAction(projectId || 'unknown', 'system', 'milestone_funded', {
          milestone_id: milestoneId,
          error: (err as Error).message,
          ecpay_trade_no: tradeNo,
          amount: tradeAmount,
          webhook_status: 'error_logged',
        });
      }
    } else if (milestoneId) {
      // 付款失敗
      console.warn(`[${requestId}] ❌ ECPay payment failed: RtnCode=${rtnCode} milestone=${milestoneId}`);
      await AuditService.logAction(projectId || 'unknown', 'system', 'payment_failed', {
        milestone_id: milestoneId,
        ecpay_rtn_code: rtnCode,
        ecpay_rtn_msg: params.RtnMsg || '',
        ecpay_trade_no: tradeNo,
        amount: tradeAmount,
      });
    }

    processedIds.add(tradeNo);
    return new NextResponse('1|OK', { status: 200, headers: { 'Content-Type': 'text/plain' } });

  } catch (error) {
    console.error(`[${requestId}] ECPay webhook error:`, error);
    return new NextResponse('0|Error', { status: 200, headers: { 'Content-Type': 'text/plain' } });
  }
}
