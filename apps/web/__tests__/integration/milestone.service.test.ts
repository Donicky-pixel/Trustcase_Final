// ============================================================
// TrustCase - MilestoneService 整合測試
// 對應: TrustCase_Module_Specification.md §模組 1
//       TC-Fund-001 ~ TC-Fund-004
//       TC-Submit-001 ~ TC-Submit-003
//       TC-Approve-001 ~ TC-Approve-002
// ============================================================

import { describe, it, expect, beforeEach } from 'vitest';
import { MilestoneService } from '@/services/milestone.service';
import { AuditService } from '@/services/audit.service';

// Test constants
const CLIENT_ID = 'user_client_001';
const FREELANCER_ID = 'user_freelancer_001';
const PROJECT_ID = 'proj_test_001';

function seedProject(overrides: Record<string, any> = {}) {
  return MilestoneService._seedProject({
    id: PROJECT_ID,
    client_id: CLIENT_ID,
    freelancer_id: FREELANCER_ID,
    status: 'in_progress',
    contract_status: 'active',
    freelancer_stripe_account_id: `acct_${FREELANCER_ID}`,
    ...overrides,
  });
}

async function createTestMilestone(overrides: Record<string, any> = {}) {
  const ms = await MilestoneService.create(PROJECT_ID, CLIENT_ID, {
    title: '前端開發',
    description: '完成首頁與商品列表頁面',
    amount: 1000,
    checklist: ['首頁載入速度 < 1s', 'RWD 手機版顯示正常', 'Lighthouse 分數 > 90'],
    ...overrides,
  });
  return ms;
}

describe('MilestoneService', () => {
  beforeEach(() => {
    MilestoneService._clear();
    AuditService._clear();
    seedProject();
  });

  // ── CRUD ──────────────────────────────────────────────────

  describe('create', () => {
    it('creates milestone with pending status', async () => {
      const ms = await createTestMilestone();
      expect(ms.id).toMatch(/^mile_/);
      expect(ms.status).toBe('pending');
      expect(ms.amount).toBe(1000);
      expect(ms.checklist).toHaveLength(3);
      expect(ms.checklist[0].checked).toBe(false);
    });

    it('generates audit log on creation', async () => {
      await createTestMilestone();
      const logs = AuditService._getAll();
      expect(logs).toHaveLength(1);
      expect(logs[0].action).toBe('milestone_created');
    });

    it('rejects missing title', async () => {
      await expect(
        MilestoneService.create(PROJECT_ID, CLIENT_ID, { title: '', description: 'test', amount: 100 })
      ).rejects.toThrow('Missing required parameter: title');
    });

    it('rejects non-positive amount', async () => {
      await expect(
        MilestoneService.create(PROJECT_ID, CLIENT_ID, { title: 'test', description: 'test', amount: -100 })
      ).rejects.toThrow('Amount must be positive');
    });
  });

  describe('listByProject', () => {
    it('returns milestones sorted by sequence', async () => {
      await createTestMilestone({ title: 'Phase 1', sequence: 2 });
      await createTestMilestone({ title: 'Phase 0', sequence: 1 });
      const result = await MilestoneService.listByProject(PROJECT_ID, CLIENT_ID);
      expect(result.data).toHaveLength(2);
      expect(result.data[0].title).toBe('Phase 0');
      expect(result.data[1].title).toBe('Phase 1');
    });
  });

  // ── TC-Fund-001: Happy Path ────────────────────────────

  describe('fundMilestone', () => {
    it('TC-Fund-001: client successfully creates checkout session', async () => {
      const ms = await createTestMilestone();
      const result = await MilestoneService.fundMilestone(ms.id, CLIENT_ID);

      expect(result.checkout_url).toMatch(/^https:\/\/checkout\.stripe\.com/);
      expect(result.session_id).toMatch(/^cs_/);
      expect(result.expires_at).toBeDefined();

      // Milestone stays pending (webhook changes it)
      const updated = MilestoneService._getMilestone(ms.id);
      expect(updated?.status).toBe('pending');

      // Audit log
      const logs = AuditService._getAll();
      const checkoutLog = logs.find((l) => l.action === 'checkout_initiated');
      expect(checkoutLog).toBeDefined();
      expect(checkoutLog?.payload.stripe_session_id).toMatch(/^cs_/);
    });

    // TC-Fund-002: Authorization
    it('TC-Fund-002: freelancer cannot fund milestone', async () => {
      const ms = await createTestMilestone();
      await expect(
        MilestoneService.fundMilestone(ms.id, FREELANCER_ID)
      ).rejects.toThrow('Only the project client');
    });

    // TC-Fund-003: State validation
    it('TC-Fund-003: cannot fund already-funded milestone', async () => {
      const ms = await createTestMilestone();
      // Simulate webhook marking as funded
      await MilestoneService.markFunded(ms.id, 'pi_test');

      await expect(
        MilestoneService.fundMilestone(ms.id, CLIENT_ID)
      ).rejects.toThrow(/Cannot perform 'FUND'/);
    });

    // TC-Fund-004: Contract check
    it('TC-Fund-004: cannot fund if contract not signed', async () => {
      MilestoneService._clear();
      seedProject({ contract_status: 'pending' });
      const ms = await createTestMilestone();

      await expect(
        MilestoneService.fundMilestone(ms.id, CLIENT_ID)
      ).rejects.toThrow('Contract must be signed');
    });
  });

  // ── TC-Submit-001 ~ 003 ────────────────────────────────

  describe('submitDelivery', () => {
    it('TC-Submit-001: freelancer successfully submits delivery', async () => {
      const ms = await createTestMilestone();
      await MilestoneService.markFunded(ms.id, 'pi_test');

      const result = await MilestoneService.submitDelivery(ms.id, FREELANCER_ID, {
        file_name: 'final_delivery_v2.zip',
        file_size: 10 * 1024 * 1024,
        file_type: 'application/zip',
        description: '完成首頁開發',
      });

      expect(result.status).toBe('submitted');
      expect(result.delivery).toBeDefined();
      expect(result.delivery!.file_name).toBe('final_delivery_v2.zip');
      expect(result.delivery!.content_hash).toMatch(/^sha256:/);
      expect(result.delivery!.submitted_at).toBeDefined();
    });

    it('TC-Submit-002: validates file type', async () => {
      const ms = await createTestMilestone();
      await MilestoneService.markFunded(ms.id, 'pi_test');

      await expect(
        MilestoneService.submitDelivery(ms.id, FREELANCER_ID, {
          file_name: 'malware.exe',
          file_size: 1024,
          file_type: 'application/x-msdownload',
          description: 'test',
        })
      ).rejects.toThrow('Unsupported file type');
    });

    it('TC-Submit-003: cannot submit unfunded milestone', async () => {
      const ms = await createTestMilestone(); // status = pending

      await expect(
        MilestoneService.submitDelivery(ms.id, FREELANCER_ID, {
          file_name: 'test.zip',
          file_size: 1024,
          file_type: 'application/zip',
          description: 'test',
        })
      ).rejects.toThrow(/Cannot submit delivery/);
    });

    it('client cannot submit delivery', async () => {
      const ms = await createTestMilestone();
      await MilestoneService.markFunded(ms.id, 'pi_test');

      await expect(
        MilestoneService.submitDelivery(ms.id, CLIENT_ID, {
          file_name: 'test.zip', file_size: 1024, file_type: 'application/zip', description: 'test',
        })
      ).rejects.toThrow('Only the assigned freelancer');
    });

    it('rejects files over 50MB', async () => {
      const ms = await createTestMilestone();
      await MilestoneService.markFunded(ms.id, 'pi_test');

      await expect(
        MilestoneService.submitDelivery(ms.id, FREELANCER_ID, {
          file_name: 'huge.zip',
          file_size: 60 * 1024 * 1024,
          file_type: 'application/zip',
          description: 'test',
        })
      ).rejects.toThrow('File too large');
    });
  });

  // ── Checklist (紅綠燈) ─────────────────────────────────

  describe('updateChecklist', () => {
    it('updates checklist item and computes status light', async () => {
      const ms = await createTestMilestone();
      await MilestoneService.markFunded(ms.id, 'pi_test');
      await MilestoneService.submitDelivery(ms.id, FREELANCER_ID, {
        file_name: 'test.zip', file_size: 1024, file_type: 'application/zip', description: 'test',
      });

      // Check first item
      const r1 = await MilestoneService.updateChecklist(ms.id, CLIENT_ID, { item_index: 0, checked: true });
      expect(r1.status_light).toBe('red'); // Not all checked
      expect(r1.is_approved).toBe(false);

      // Check remaining items
      await MilestoneService.updateChecklist(ms.id, CLIENT_ID, { item_index: 1, checked: true });
      const r3 = await MilestoneService.updateChecklist(ms.id, CLIENT_ID, { item_index: 2, checked: true });
      expect(r3.status_light).toBe('green');
      expect(r3.is_approved).toBe(true);
    });

    it('rejects out-of-range index', async () => {
      const ms = await createTestMilestone();
      await MilestoneService.markFunded(ms.id, 'pi_test');
      await MilestoneService.submitDelivery(ms.id, FREELANCER_ID, {
        file_name: 'test.zip', file_size: 1024, file_type: 'application/zip', description: 'test',
      });

      await expect(
        MilestoneService.updateChecklist(ms.id, CLIENT_ID, { item_index: 99, checked: true })
      ).rejects.toThrow('out of range');
    });

    it('only client can update checklist', async () => {
      const ms = await createTestMilestone();
      await MilestoneService.markFunded(ms.id, 'pi_test');
      await MilestoneService.submitDelivery(ms.id, FREELANCER_ID, {
        file_name: 'test.zip', file_size: 1024, file_type: 'application/zip', description: 'test',
      });

      await expect(
        MilestoneService.updateChecklist(ms.id, FREELANCER_ID, { item_index: 0, checked: true })
      ).rejects.toThrow('Only the project client');
    });
  });

  // ── TC-Approve-001 ~ 002 ───────────────────────────────

  describe('approveMilestone', () => {
    async function setupApproval() {
      const ms = await createTestMilestone();
      await MilestoneService.markFunded(ms.id, 'pi_test');
      await MilestoneService.submitDelivery(ms.id, FREELANCER_ID, {
        file_name: 'test.zip', file_size: 1024, file_type: 'application/zip', description: 'final',
      });
      // Check all checklist items → green
      for (let i = 0; i < 3; i++) {
        await MilestoneService.updateChecklist(ms.id, CLIENT_ID, { item_index: i, checked: true });
      }
      return ms;
    }

    it('TC-Approve-001: client approves and releases payment', async () => {
      const ms = await setupApproval();
      const result = await MilestoneService.approveMilestone(ms.id, CLIENT_ID);

      expect(result.milestone.status).toBe('approved');
      expect(result.transfer.stripe_transfer_id).toMatch(/^tr_/);
      expect(result.transfer.amount).toBe(1000);

      // Audit logs: milestone_approved + payment_released
      const logs = AuditService._getAll();
      expect(logs.find((l) => l.action === 'milestone_approved')).toBeDefined();
      expect(logs.find((l) => l.action === 'payment_released')).toBeDefined();
    });

    it('TC-Approve-002: rejects when freelancer has no Stripe account', async () => {
      MilestoneService._clear();
      seedProject({ freelancer_stripe_account_id: null });
      const ms = await setupApproval();

      await expect(
        MilestoneService.approveMilestone(ms.id, CLIENT_ID)
      ).rejects.toThrow('Stripe Connect account');
    });

    it('rejects when checklist not fully green', async () => {
      const ms = await createTestMilestone();
      await MilestoneService.markFunded(ms.id, 'pi_test');
      await MilestoneService.submitDelivery(ms.id, FREELANCER_ID, {
        file_name: 'test.zip', file_size: 1024, file_type: 'application/zip', description: 'test',
      });
      // Only check 1 of 3
      await MilestoneService.updateChecklist(ms.id, CLIENT_ID, { item_index: 0, checked: true });

      await expect(
        MilestoneService.approveMilestone(ms.id, CLIENT_ID)
      ).rejects.toThrow('All checklist items must be checked');
    });

    it('freelancer cannot approve', async () => {
      const ms = await setupApproval();
      await expect(
        MilestoneService.approveMilestone(ms.id, FREELANCER_ID)
      ).rejects.toThrow('Only the project client');
    });
  });

  // ── requestRevision ────────────────────────────────────

  describe('requestRevision', () => {
    it('returns milestone to funded status and resets checklist', async () => {
      const ms = await createTestMilestone();
      await MilestoneService.markFunded(ms.id, 'pi_test');
      await MilestoneService.submitDelivery(ms.id, FREELANCER_ID, {
        file_name: 'test.zip', file_size: 1024, file_type: 'application/zip', description: 'test',
      });
      await MilestoneService.updateChecklist(ms.id, CLIENT_ID, { item_index: 0, checked: true });

      const result = await MilestoneService.requestRevision(ms.id, CLIENT_ID, {
        reason: '首頁缺少輪播圖片功能',
      });

      expect(result.status).toBe('funded');
      expect(result.checklist.every((c) => !c.checked)).toBe(true);
    });
  });

  // ── raiseDispute ───────────────────────────────────────

  describe('raiseDispute', () => {
    it('transitions to dispute status', async () => {
      const ms = await createTestMilestone();
      await MilestoneService.markFunded(ms.id, 'pi_test');
      await MilestoneService.submitDelivery(ms.id, FREELANCER_ID, {
        file_name: 'test.zip', file_size: 1024, file_type: 'application/zip', description: 'test',
      });

      const result = await MilestoneService.raiseDispute(ms.id, CLIENT_ID, {
        type: 'delivery_not_matching_spec',
        description: '交付物與規格書描述不符',
        evidence_urls: ['https://example.com/screenshot.png'],
      });

      expect(result.status).toBe('dispute');
    });
  });

  // ── Full lifecycle (E2E) ───────────────────────────────

  describe('full milestone lifecycle', () => {
    it('pending → funded → submitted → approved → released', async () => {
      const ms = await createTestMilestone();
      expect(ms.status).toBe('pending');

      // Fund via webhook
      const funded = await MilestoneService.markFunded(ms.id, 'pi_lifecycle_test');
      expect(funded.status).toBe('funded');

      // Submit delivery
      const submitted = await MilestoneService.submitDelivery(ms.id, FREELANCER_ID, {
        file_name: 'final.zip', file_size: 2048, file_type: 'application/zip', description: '完整交付',
      });
      expect(submitted.status).toBe('submitted');

      // Check all items
      for (let i = 0; i < 3; i++) {
        await MilestoneService.updateChecklist(ms.id, CLIENT_ID, { item_index: i, checked: true });
      }

      // Approve
      const result = await MilestoneService.approveMilestone(ms.id, CLIENT_ID);
      expect(result.milestone.status).toBe('approved');

      // Transfer complete via webhook
      const released = await MilestoneService.markReleased(ms.id, result.transfer.stripe_transfer_id);
      expect(released.status).toBe('released');

      // Count all audit logs for this lifecycle
      const allLogs = AuditService._getAll().filter((l) => l.payload.milestone_id === ms.id);
      expect(allLogs.length).toBeGreaterThanOrEqual(5);
    });
  });
});
