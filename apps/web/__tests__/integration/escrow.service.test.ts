// ============================================================
// TrustCase - EscrowService 整合測試
// 對應: TrustCase_Module_Specification.md §模組 3
// 對應 BDD: epic_transaction.feature
//
// 測試覆蓋:
//   - 入金 recordDeposit → pending 增加
//   - 釋放 recordRelease → client pending↓, freelancer available↑
//   - 退款 refundEscrow → client pending↓, client available↑
//   - 提款 withdraw → available↓, pending txn
//   - 銀行帳戶 CRUD
//   - 交易紀錄查詢 (分頁 + 篩選)
//   - 餘額不足防護
// ============================================================

import { describe, it, expect, beforeEach } from 'vitest';
import { EscrowService } from '@/services/escrow.service';

const CLIENT = 'user_client_001';
const FREELANCER = 'user_freelancer_001';
const MILESTONE_ID = 'mile_test_001';

describe('EscrowService', () => {
  beforeEach(() => {
    EscrowService._clear();
  });

  // ── Balance ──────────────────────────────────────────────

  describe('getBalance', () => {
    it('returns zero balance for new user', async () => {
      const bal = await EscrowService.getBalance(CLIENT);
      expect(bal.available).toBe(0);
      expect(bal.pending).toBe(0);
      expect(bal.currency).toBe('USD');
    });
  });

  // ── Deposit ──────────────────────────────────────────────

  describe('recordDeposit', () => {
    it('increases pending balance', async () => {
      await EscrowService.recordDeposit(CLIENT, MILESTONE_ID, 1000, 'pi_test_001');
      const bal = await EscrowService.getBalance(CLIENT);
      expect(bal.pending).toBe(1000);
      expect(bal.available).toBe(0);
    });

    it('accumulates multiple deposits', async () => {
      await EscrowService.recordDeposit(CLIENT, 'mile_1', 1000, 'pi_1');
      await EscrowService.recordDeposit(CLIENT, 'mile_2', 2000, 'pi_2');
      const bal = await EscrowService.getBalance(CLIENT);
      expect(bal.pending).toBe(3000);
    });

    it('creates a transaction record', async () => {
      await EscrowService.recordDeposit(CLIENT, MILESTONE_ID, 1000, 'pi_test_001');
      const result = await EscrowService.getTransactions(CLIENT);
      expect(result.data).toHaveLength(1);
      expect(result.data[0].type).toBe('deposit');
      expect(result.data[0].amount).toBe(1000);
      expect(result.data[0].stripe_ref).toBe('pi_test_001');
    });
  });

  // ── Release ──────────────────────────────────────────────

  describe('recordRelease', () => {
    it('transfers from client pending to freelancer available', async () => {
      await EscrowService.recordDeposit(CLIENT, MILESTONE_ID, 1000, 'pi_test');

      await EscrowService.recordRelease(CLIENT, FREELANCER, MILESTONE_ID, 1000, 'tr_test');

      const clientBal = await EscrowService.getBalance(CLIENT);
      expect(clientBal.pending).toBe(0);

      const freelancerBal = await EscrowService.getBalance(FREELANCER);
      expect(freelancerBal.available).toBe(1000);
    });

    it('creates dual transaction records', async () => {
      await EscrowService.recordDeposit(CLIENT, MILESTONE_ID, 1000, 'pi_test');
      await EscrowService.recordRelease(CLIENT, FREELANCER, MILESTONE_ID, 1000, 'tr_test');

      const clientTxns = await EscrowService.getTransactions(CLIENT);
      const releaseTxn = clientTxns.data.find((t) => t.type === 'release');
      expect(releaseTxn).toBeDefined();

      const freelancerTxns = await EscrowService.getTransactions(FREELANCER);
      expect(freelancerTxns.data).toHaveLength(1);
      expect(freelancerTxns.data[0].type).toBe('release');
    });
  });

  // ── releaseEscrow (管理員版) ─────────────────────────────

  describe('releaseEscrow', () => {
    it('releases escrow with explicit parameters', async () => {
      await EscrowService.recordDeposit(CLIENT, MILESTONE_ID, 5000, 'pi_test');

      const txn = await EscrowService.releaseEscrow('esc_test', CLIENT, {
        client_id: CLIENT,
        freelancer_id: FREELANCER,
        amount: 5000,
      });

      expect(txn.type).toBe('release');
      expect(txn.status).toBe('completed');
      expect(txn.stripe_ref).toMatch(/^tr_/);

      const clientBal = await EscrowService.getBalance(CLIENT);
      expect(clientBal.pending).toBe(0);

      const freelancerBal = await EscrowService.getBalance(FREELANCER);
      expect(freelancerBal.available).toBe(5000);
    });

    it('rejects release exceeding pending balance', async () => {
      await EscrowService.recordDeposit(CLIENT, MILESTONE_ID, 1000, 'pi_test');

      await expect(
        EscrowService.releaseEscrow('esc_test', CLIENT, {
          client_id: CLIENT,
          freelancer_id: FREELANCER,
          amount: 2000,
        })
      ).rejects.toThrow('Insufficient escrow balance');
    });

    it('rejects zero/negative amounts', async () => {
      await expect(
        EscrowService.releaseEscrow('esc_test', CLIENT, {
          client_id: CLIENT,
          freelancer_id: FREELANCER,
          amount: 0,
        })
      ).rejects.toThrow('Release amount must be positive');
    });
  });

  // ── Refund ───────────────────────────────────────────────

  describe('refundEscrow', () => {
    it('full refund: pending → available', async () => {
      await EscrowService.recordDeposit(CLIENT, MILESTONE_ID, 3000, 'pi_test');

      const txn = await EscrowService.refundEscrow('esc_test', CLIENT, {
        client_id: CLIENT,
        amount: 3000,
        reason: 'Project cancelled',
      });

      expect(txn.type).toBe('refund');
      expect(txn.description).toContain('Project cancelled');

      const bal = await EscrowService.getBalance(CLIENT);
      expect(bal.pending).toBe(0);
      expect(bal.available).toBe(3000);
    });

    it('partial refund: keeps remainder in pending', async () => {
      await EscrowService.recordDeposit(CLIENT, MILESTONE_ID, 5000, 'pi_test');

      await EscrowService.refundEscrow('esc_test', CLIENT, {
        client_id: CLIENT,
        amount: 2000,
        reason: 'Dispute - partial refund',
      });

      const bal = await EscrowService.getBalance(CLIENT);
      expect(bal.pending).toBe(3000);
      expect(bal.available).toBe(2000);
    });

    it('rejects refund exceeding pending', async () => {
      await EscrowService.recordDeposit(CLIENT, MILESTONE_ID, 1000, 'pi_test');

      await expect(
        EscrowService.refundEscrow('esc_test', CLIENT, {
          client_id: CLIENT,
          amount: 5000,
          reason: 'Over-refund attempt',
        })
      ).rejects.toThrow('Insufficient escrow balance for refund');
    });
  });

  // ── Withdraw ─────────────────────────────────────────────

  describe('withdraw', () => {
    it('decreases available balance', async () => {
      // Give freelancer some available balance
      await EscrowService.recordDeposit(CLIENT, MILESTONE_ID, 3000, 'pi_test');
      await EscrowService.recordRelease(CLIENT, FREELANCER, MILESTONE_ID, 3000, 'tr_test');

      const bank = await EscrowService.addBankAccount(FREELANCER, {
        bank_name: '國泰世華',
        account_number: '123456789012',
        routing_number: '0130',
      });

      const txn = await EscrowService.withdraw(FREELANCER, {
        amount: 2000,
        bank_account_id: bank.id,
      });

      expect(txn.type).toBe('withdraw');
      expect(txn.status).toBe('pending');
      expect(txn.amount).toBe(2000);

      const bal = await EscrowService.getBalance(FREELANCER);
      expect(bal.available).toBe(1000);
    });

    it('rejects withdrawal exceeding available', async () => {
      const bank = await EscrowService.addBankAccount(FREELANCER, {
        bank_name: 'Test', account_number: '1234', routing_number: '0001',
      });

      await expect(
        EscrowService.withdraw(FREELANCER, { amount: 100, bank_account_id: bank.id })
      ).rejects.toThrow('Insufficient balance');
    });

    it('rejects invalid bank account', async () => {
      // Give some balance so we get past the balance check
      await EscrowService.recordDeposit(FREELANCER, 'mile_dummy', 500, 'pi_dummy');
      await EscrowService.recordRelease(CLIENT, FREELANCER, 'mile_dummy', 500, 'tr_dummy');

      await expect(
        EscrowService.withdraw(FREELANCER, { amount: 100, bank_account_id: 'ba_nonexistent' })
      ).rejects.toThrow('Bank account');
    });
  });

  // ── Bank Account ─────────────────────────────────────────

  describe('bankAccounts', () => {
    it('adds bank account with last4 masking', async () => {
      const account = await EscrowService.addBankAccount(FREELANCER, {
        bank_name: '玉山銀行',
        account_number: '9876543210',
        routing_number: '8080',
      });

      expect(account.id).toMatch(/^ba_/);
      expect(account.account_last4).toBe('3210');
      expect(account.routing_number_last4).toBe('8080');
      expect(account.is_default).toBe(true);
    });

    it('new account becomes default, previous loses default', async () => {
      const first = await EscrowService.addBankAccount(FREELANCER, {
        bank_name: 'Bank A', account_number: '1111', routing_number: '0001',
      });
      const second = await EscrowService.addBankAccount(FREELANCER, {
        bank_name: 'Bank B', account_number: '2222', routing_number: '0002',
      });

      const accounts = await EscrowService.getBankAccounts(FREELANCER);
      expect(accounts).toHaveLength(2);

      const firstUpdated = accounts.find((a) => a.id === first.id);
      expect(firstUpdated?.is_default).toBe(false);

      const secondUpdated = accounts.find((a) => a.id === second.id);
      expect(secondUpdated?.is_default).toBe(true);
    });
  });

  // ── Transactions Query ───────────────────────────────────

  describe('getTransactions', () => {
    it('filters by type', async () => {
      await EscrowService.recordDeposit(CLIENT, 'mile_1', 1000, 'pi_1');
      await EscrowService.recordDeposit(CLIENT, 'mile_2', 2000, 'pi_2');
      await EscrowService.recordRelease(CLIENT, FREELANCER, 'mile_1', 1000, 'tr_1');

      const deposits = await EscrowService.getTransactions(CLIENT, { type: 'deposit' });
      expect(deposits.data).toHaveLength(2);
      expect(deposits.data.every((t) => t.type === 'deposit')).toBe(true);
    });

    it('supports cursor-based pagination', async () => {
      for (let i = 0; i < 5; i++) {
        await EscrowService.recordDeposit(CLIENT, `mile_${i}`, 100, `pi_${i}`);
      }

      const page1 = await EscrowService.getTransactions(CLIENT, { limit: 2 });
      expect(page1.data).toHaveLength(2);
      expect(page1.has_more).toBe(true);
      expect(page1.next_cursor).toBeDefined();

      const page2 = await EscrowService.getTransactions(CLIENT, {
        limit: 2,
        cursor: page1.next_cursor,
      });
      expect(page2.data).toHaveLength(2);
      expect(page2.data[0].id).not.toBe(page1.data[0].id);
    });

    it('returns newest first', async () => {
      await EscrowService.recordDeposit(CLIENT, 'mile_old', 100, 'pi_old');
      await new Promise((r) => setTimeout(r, 10));
      await EscrowService.recordDeposit(CLIENT, 'mile_new', 200, 'pi_new');

      const result = await EscrowService.getTransactions(CLIENT);
      expect(result.data[0].amount).toBe(200); // newest first
    });
  });
});
