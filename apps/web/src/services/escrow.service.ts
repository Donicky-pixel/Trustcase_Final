// ============================================================
// TrustCase - EscrowService
// 對應: TrustCase_API_Specification.md (Escrow 相關端點)
//
// Phase 0: In-memory ledger
// Phase 1: Prisma + Stripe Connect
// ============================================================

import { randomUUID } from 'crypto';
import { NotFoundError, ForbiddenError, BusinessRuleError } from '../lib/errors';

interface EscrowTransaction {
  id: string;
  user_id: string;
  milestone_id: string | null;
  type: 'deposit' | 'release' | 'refund' | 'withdraw';
  amount: number;
  currency: string;
  status: 'completed' | 'pending' | 'failed';
  stripe_ref: string | null;
  description: string;
  created_at: string;
}

interface EscrowBalance {
  user_id: string;
  available: number;
  pending: number;
  currency: string;
}

interface BankAccount {
  id: string;
  user_id: string;
  bank_name: string;
  account_last4: string;
  routing_number_last4: string;
  is_default: boolean;
  created_at: string;
}

const transactions: EscrowTransaction[] = [];
const balances = new Map<string, EscrowBalance>();
const bankAccounts = new Map<string, BankAccount[]>();

function genId(prefix: string): string {
  return `${prefix}_${randomUUID().replace(/-/g, '').slice(0, 16)}`;
}

function getOrCreateBalance(userId: string): EscrowBalance {
  if (!balances.has(userId)) {
    balances.set(userId, { user_id: userId, available: 0, pending: 0, currency: 'USD' });
  }
  return balances.get(userId)!;
}

export const EscrowService = {

  /** 查詢餘額 */
  async getBalance(userId: string): Promise<EscrowBalance> {
    return getOrCreateBalance(userId);
  },

  /** 查詢交易記錄 */
  async getTransactions(
    userId: string,
    opts: { type?: string; limit?: number; cursor?: string } = {}
  ): Promise<{ data: EscrowTransaction[]; has_more: boolean; next_cursor?: string }> {
    let list = transactions.filter((t) => t.user_id === userId);
    if (opts.type) list = list.filter((t) => t.type === opts.type);
    list.sort((a, b) => b.created_at.localeCompare(a.created_at));

    const limit = opts.limit || 20;
    let startIdx = 0;
    if (opts.cursor) {
      const idx = list.findIndex((t) => t.id === opts.cursor);
      if (idx >= 0) startIdx = idx + 1;
    }

    const page = list.slice(startIdx, startIdx + limit + 1);
    const hasMore = page.length > limit;
    if (hasMore) page.pop();

    return { data: page, has_more: hasMore, next_cursor: hasMore ? page[page.length - 1]?.id : undefined };
  },

  /** 記錄入金 (by webhook) */
  async recordDeposit(userId: string, milestoneId: string, amount: number, stripeRef: string): Promise<void> {
    const bal = getOrCreateBalance(userId);
    // Deposit goes to pending (held in escrow)
    bal.pending += amount;
    transactions.push({
      id: genId('txn'),
      user_id: userId,
      milestone_id: milestoneId,
      type: 'deposit',
      amount,
      currency: 'USD',
      status: 'completed',
      stripe_ref: stripeRef,
      description: `Escrow deposit for milestone ${milestoneId}`,
      created_at: new Date().toISOString(),
    });
  },

  /** 記錄釋放 (milestone approved) */
  async recordRelease(clientId: string, freelancerId: string, milestoneId: string, amount: number, stripeRef: string): Promise<void> {
    const clientBal = getOrCreateBalance(clientId);
    clientBal.pending = Math.max(0, clientBal.pending - amount);

    const freelancerBal = getOrCreateBalance(freelancerId);
    freelancerBal.available += amount;

    const ts = new Date().toISOString();
    transactions.push({
      id: genId('txn'), user_id: clientId, milestone_id: milestoneId,
      type: 'release', amount, currency: 'USD', status: 'completed',
      stripe_ref: stripeRef, description: `Escrow released for milestone ${milestoneId}`, created_at: ts,
    });
    transactions.push({
      id: genId('txn'), user_id: freelancerId, milestone_id: milestoneId,
      type: 'release', amount, currency: 'USD', status: 'completed',
      stripe_ref: stripeRef, description: `Payment received for milestone ${milestoneId}`, created_at: ts,
    });
  },

  /** 提款 */
  async withdraw(
    userId: string,
    data: { amount: number; bank_account_id: string }
  ): Promise<EscrowTransaction> {
    const bal = getOrCreateBalance(userId);
    if (data.amount > bal.available) {
      throw new BusinessRuleError('business_rule_violation', `Insufficient balance. Available: ${bal.available}`);
    }

    const accounts = bankAccounts.get(userId) || [];
    if (!accounts.find((a) => a.id === data.bank_account_id)) {
      throw new NotFoundError('Bank account');
    }

    bal.available -= data.amount;

    const txn: EscrowTransaction = {
      id: genId('txn'),
      user_id: userId,
      milestone_id: null,
      type: 'withdraw',
      amount: data.amount,
      currency: 'USD',
      status: 'pending', // Phase 1: Stripe payout
      stripe_ref: `po_${randomUUID().replace(/-/g, '').slice(0, 24)}`,
      description: `Withdrawal to bank account`,
      created_at: new Date().toISOString(),
    };
    transactions.push(txn);
    return txn;
  },

  /** 銀行帳戶管理 */
  async addBankAccount(
    userId: string,
    data: { bank_name: string; account_number: string; routing_number: string }
  ): Promise<BankAccount> {
    const account: BankAccount = {
      id: genId('ba'),
      user_id: userId,
      bank_name: data.bank_name,
      account_last4: data.account_number.slice(-4),
      routing_number_last4: data.routing_number.slice(-4),
      is_default: true,
      created_at: new Date().toISOString(),
    };
    const existing = bankAccounts.get(userId) || [];
    existing.forEach((a) => { a.is_default = false; });
    existing.push(account);
    bankAccounts.set(userId, existing);
    return account;
  },

  async getBankAccounts(userId: string): Promise<BankAccount[]> {
    return bankAccounts.get(userId) || [];
  },

  /**
   * 查詢單筆託管紀錄
   *
   * 前置: escrowId 存在, userId 是相關方
   * 後置: 返回完整 escrow 資訊（含 milestone 與交易明細）
   */
  async getEscrowById(
    escrowId: string,
    userId: string
  ): Promise<{
    id: string;
    milestone_id: string;
    amount: number;
    currency: string;
    status: 'held' | 'released' | 'refunded' | 'partial_refund';
    funded_at: string | null;
    released_at: string | null;
    transactions: EscrowTransaction[];
  }> {
    // Phase 0: escrowId = 合成 ID，從 transactions 重組
    // 慣例: escrowId = `esc_${milestoneId 的後 16 碼}`
    const milestoneId = escrowId.replace('esc_', 'mile_');

    const related = transactions.filter((t) =>
      t.milestone_id === milestoneId || t.milestone_id === escrowId
    );

    if (related.length === 0) {
      // 嘗試直接用 escrowId 匹配
      const direct = transactions.find((t) => t.id === escrowId);
      if (!direct) throw new NotFoundError('Escrow record');
      if (direct.user_id !== userId) throw new ForbiddenError('You are not part of this escrow');

      return {
        id: escrowId,
        milestone_id: direct.milestone_id || '',
        amount: direct.amount,
        currency: direct.currency,
        status: direct.type === 'release' ? 'released' : direct.type === 'refund' ? 'refunded' : 'held',
        funded_at: direct.type === 'deposit' ? direct.created_at : null,
        released_at: direct.type === 'release' ? direct.created_at : null,
        transactions: [direct],
      };
    }

    // 檢查權限
    const isRelated = related.some((t) => t.user_id === userId);
    if (!isRelated) throw new ForbiddenError('You are not part of this escrow');

    const deposit = related.find((t) => t.type === 'deposit');
    const release = related.find((t) => t.type === 'release');
    const refund = related.find((t) => t.type === 'refund');

    let status: 'held' | 'released' | 'refunded' | 'partial_refund' = 'held';
    if (release) status = 'released';
    if (refund && !release) status = 'refunded';
    if (refund && release) status = 'partial_refund';

    return {
      id: escrowId,
      milestone_id: milestoneId,
      amount: deposit?.amount || 0,
      currency: 'USD',
      status,
      funded_at: deposit?.created_at || null,
      released_at: release?.created_at || null,
      transactions: related.sort((a, b) => a.created_at.localeCompare(b.created_at)),
    };
  },

  /**
   * 釋放託管資金 (escrow → 接案者)
   *
   * 前置:
   *   1. escrowId 對應的 milestone 存在
   *   2. milestone.status === 'approved'
   *   3. userId === 系統 或 admin
   *
   * 後置:
   *   1. client pending 減少, freelancer available 增加
   *   2. 建立 release 交易紀錄
   *   3. 審計: payment_released
   *
   * 通常由 webhook/approve 流程自動觸發，此端點供管理員手動操作
   */
  async releaseEscrow(
    escrowId: string,
    userId: string,
    data: { client_id: string; freelancer_id: string; amount: number; stripe_transfer_id?: string }
  ): Promise<EscrowTransaction> {
    if (data.amount <= 0) {
      throw new BusinessRuleError('business_rule_violation', 'Release amount must be positive');
    }

    const clientBal = getOrCreateBalance(data.client_id);
    if (clientBal.pending < data.amount) {
      throw new BusinessRuleError('business_rule_violation',
        `Insufficient escrow balance. Held: ${clientBal.pending}, Release: ${data.amount}`);
    }

    // 轉帳
    clientBal.pending -= data.amount;
    const freelancerBal = getOrCreateBalance(data.freelancer_id);
    freelancerBal.available += data.amount;

    const stripeRef = data.stripe_transfer_id || `tr_${randomUUID().replace(/-/g, '').slice(0, 24)}`;
    const ts = new Date().toISOString();
    const milestoneId = escrowId.replace('esc_', 'mile_');

    // Client side: release record
    const clientTxn: EscrowTransaction = {
      id: genId('txn'), user_id: data.client_id, milestone_id: milestoneId,
      type: 'release', amount: data.amount, currency: 'USD', status: 'completed',
      stripe_ref: stripeRef, description: `Escrow released for milestone ${milestoneId}`, created_at: ts,
    };
    transactions.push(clientTxn);

    // Freelancer side: receive record
    transactions.push({
      id: genId('txn'), user_id: data.freelancer_id, milestone_id: milestoneId,
      type: 'release', amount: data.amount, currency: 'USD', status: 'completed',
      stripe_ref: stripeRef, description: `Payment received for milestone ${milestoneId}`, created_at: ts,
    });

    return clientTxn;
  },

  /**
   * 退款 (escrow → 業主)
   *
   * 前置:
   *   1. escrowId 對應的託管資金存在
   *   2. 有足夠 pending 餘額
   *   3. userId === admin 或系統觸發（爭議裁決）
   *
   * 後置:
   *   1. client pending 減少, client available 增加（或直接退回 Stripe）
   *   2. 建立 refund 交易紀錄
   *   3. 審計: payment_refunded
   *
   * 支援全額退款和部分退款
   */
  async refundEscrow(
    escrowId: string,
    userId: string,
    data: { client_id: string; amount: number; reason: string; stripe_refund_id?: string }
  ): Promise<EscrowTransaction> {
    if (data.amount <= 0) {
      throw new BusinessRuleError('business_rule_violation', 'Refund amount must be positive');
    }

    const clientBal = getOrCreateBalance(data.client_id);
    if (clientBal.pending < data.amount) {
      throw new BusinessRuleError('business_rule_violation',
        `Insufficient escrow balance for refund. Held: ${clientBal.pending}, Refund: ${data.amount}`);
    }

    // 退回 client
    clientBal.pending -= data.amount;
    clientBal.available += data.amount;
    // Phase 1: 直接呼叫 Stripe Refund API 退回信用卡，不加到 available

    const stripeRef = data.stripe_refund_id || `re_${randomUUID().replace(/-/g, '').slice(0, 24)}`;
    const milestoneId = escrowId.replace('esc_', 'mile_');

    const txn: EscrowTransaction = {
      id: genId('txn'),
      user_id: data.client_id,
      milestone_id: milestoneId,
      type: 'refund',
      amount: data.amount,
      currency: 'USD',
      status: 'completed',
      stripe_ref: stripeRef,
      description: `Refund: ${data.reason}`,
      created_at: new Date().toISOString(),
    };
    transactions.push(txn);

    return txn;
  },

  // Test helpers
  _clear() { transactions.length = 0; balances.clear(); bankAccounts.clear(); },
};
