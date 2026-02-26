// ============================================================
// TrustCase - 全流程端對端整合測試
// 對應: TrustCase_PRD.md 核心使用者旅程
// 對應 BDD: epic_spec + epic_transaction + epic_audit
//
// 模擬完整業務流程:
//   1. 業主建立專案
//   2. AI 生成規格 → 確認
//   3. 生成合約 → 雙方簽署
//   4. 建立里程碑 → 業主付款
//   5. 接案者交付 → 業主驗收
//   6. 審批通過 → 資金釋放
//   7. 接案者提款
//   8. 全程審計日誌驗證
//
// 另外測試:
//   - 爭議流程 (dispute path)
//   - 修改請求流程 (revision path)
//   - 退款流程 (refund path)
// ============================================================

import { describe, it, expect, beforeEach } from 'vitest';
import { ProjectService } from '@/services/project.service';
import { SpecService } from '@/services/spec.service';
import { ContractService } from '@/services/contract.service';
import { MilestoneService } from '@/services/milestone.service';
import { EscrowService } from '@/services/escrow.service';
import { AuditService } from '@/services/audit.service';

// ── Actors ───────────────────────────────────────────────
const CLIENT = 'user_client_alice';
const FREELANCER = 'user_freelancer_bob';
const OUTSIDER = 'user_outsider_eve';

// ── Helpers ──────────────────────────────────────────────
function clearAll() {
  ProjectService._clear();
  SpecService._clear();
  ContractService._clear();
  MilestoneService._clear();
  EscrowService._clear();
  AuditService._clear();
}

describe('Full Lifecycle E2E', () => {
  beforeEach(() => {
    clearAll();
  });

  // ════════════════════════════════════════════════════════
  // Happy Path: 完整正常流程
  // ════════════════════════════════════════════════════════

  it('Happy Path: project → spec → contract → fund → submit → approve → withdraw', async () => {
    // ── Step 1: 業主建立專案 ─────────────────────────────
    const project = await ProjectService.create(CLIENT, {
      title: 'TrustCase MVP',
      description: '建立一個 AI 驅動的軟體交付託管平台',
      budget_min: 50000,
      budget_max: 80000,
      currency: 'USD',
    });
    expect(project.status).toBe('draft');
    expect(project.client_id).toBe(CLIENT);

    // ── Step 2: AI 生成規格 → 確認 ──────────────────────
    // Seed project stubs for services that need it
    SpecService._seedProject({
      id: project.id, client_id: CLIENT, freelancer_id: null, status: 'draft',
    });

    const spec = await SpecService.generate(project.id, CLIENT, {
      prompt: '需要用戶認證、專案管理、里程碑追蹤、金流託管功能',
    });
    expect(spec.status).toBe('draft');
    expect(spec.content.user_stories.length).toBeGreaterThan(0);

    const confirmedSpec = await SpecService.confirm(spec.id, CLIENT);
    expect(confirmedSpec.status).toBe('confirmed');

    // ── Step 3: 專案發布 + 指派接案者 ───────────────────
    // Update project stub status for publish
    ProjectService._seed({
      ...project,
      spec_confirmed: true,
    } as any);

    const published = await ProjectService.publish(project.id, CLIENT);
    expect(published.status).toBe('open');

    const assigned = await ProjectService.assignFreelancer(project.id, CLIENT, FREELANCER);
    expect(assigned.freelancer_id).toBe(FREELANCER);

    // ── Step 4: 生成合約 → 雙方簽署 ────────────────────
    ContractService._seedProject({
      id: project.id, client_id: CLIENT, freelancer_id: FREELANCER,
    });

    const contract = await ContractService.generate(project.id, CLIENT, {
      scope: '按規格書開發 TrustCase MVP',
      payment_terms: 'Milestone-based escrow',
      ip_assignment: 'buyout',
      warranty: '90 days',
    });
    expect(contract.status).toBe('draft');
    expect(contract.content_hash).toMatch(/^sha256:/);

    await ContractService.sign(contract.id, CLIENT, {
      agreed_to_terms: true, ip_address: '203.0.113.1',
    });
    const activeContract = await ContractService.sign(contract.id, FREELANCER, {
      agreed_to_terms: true, ip_address: '203.0.113.2',
    });
    expect(activeContract.status).toBe('active');

    // ── Step 5: 建立里程碑 ─────────────────────────────
    MilestoneService._seedProject({
      id: project.id,
      client_id: CLIENT,
      freelancer_id: FREELANCER,
      status: 'in_progress',
      contract_status: 'active',
      freelancer_stripe_account_id: `acct_${FREELANCER}`,
    });

    const milestone = await MilestoneService.create(project.id, CLIENT, {
      title: 'Phase 1: 用戶認證模組',
      description: '實作 Clerk 整合、登入/註冊頁面、角色管理',
      amount: 15000,
      checklist: [
        '登入頁面正常運作',
        '註冊流程完整',
        'OAuth (Google/GitHub) 整合',
        'JWT token 驗證',
      ],
    });
    expect(milestone.status).toBe('pending');
    expect(milestone.checklist).toHaveLength(4);

    // ── Step 6: 業主付款（模擬 webhook） ────────────────
    const funded = await MilestoneService.markFunded(milestone.id, 'pi_live_test_001');
    expect(funded.status).toBe('funded');

    // 記錄入金到 escrow
    await EscrowService.recordDeposit(CLIENT, milestone.id, 15000, 'pi_live_test_001');
    const clientBal = await EscrowService.getBalance(CLIENT);
    expect(clientBal.pending).toBe(15000);

    // ── Step 7: 接案者提交交付物 ────────────────────────
    const submitted = await MilestoneService.submitDelivery(milestone.id, FREELANCER, {
      file_name: 'auth-module-v1.zip',
      file_size: 5 * 1024 * 1024,
      file_type: 'application/zip',
      description: '用戶認證模組完整交付，含測試報告',
    });
    expect(submitted.status).toBe('submitted');
    expect(submitted.delivery!.content_hash).toMatch(/^sha256:/);

    // ── Step 8: 業主驗收 (checklist) ────────────────────
    // Check items one by one
    for (let i = 0; i < 4; i++) {
      const result = await MilestoneService.updateChecklist(milestone.id, CLIENT, {
        item_index: i,
        checked: true,
      });

      if (i < 3) {
        expect(result.status_light).toBe('red');
        expect(result.is_approved).toBe(false);
      } else {
        expect(result.status_light).toBe('green');
        expect(result.is_approved).toBe(true);
      }
    }

    // ── Step 9: 審批通過 → 資金釋放 ────────────────────
    const approval = await MilestoneService.approveMilestone(milestone.id, CLIENT);
    expect(approval.milestone.status).toBe('approved');
    expect(approval.transfer.stripe_transfer_id).toMatch(/^tr_/);
    expect(approval.transfer.amount).toBe(15000);

    // 記錄 escrow release
    await EscrowService.recordRelease(CLIENT, FREELANCER, milestone.id, 15000, approval.transfer.stripe_transfer_id);
    const clientBalAfter = await EscrowService.getBalance(CLIENT);
    expect(clientBalAfter.pending).toBe(0);
    const freelancerBal = await EscrowService.getBalance(FREELANCER);
    expect(freelancerBal.available).toBe(15000);

    // ── Step 10: Webhook → released ────────────────────
    const released = await MilestoneService.markReleased(milestone.id, approval.transfer.stripe_transfer_id);
    expect(released.status).toBe('released');

    // ── Step 11: 接案者提款 ─────────────────────────────
    const bankAccount = await EscrowService.addBankAccount(FREELANCER, {
      bank_name: '玉山銀行',
      account_number: '0081234567890',
      routing_number: '8080',
    });
    const withdrawal = await EscrowService.withdraw(FREELANCER, {
      amount: 15000,
      bank_account_id: bankAccount.id,
    });
    expect(withdrawal.status).toBe('pending');
    expect(withdrawal.amount).toBe(15000);

    const finalBal = await EscrowService.getBalance(FREELANCER);
    expect(finalBal.available).toBe(0);

    // ── Step 12: 驗證審計日誌 ───────────────────────────
    const allLogs = AuditService._getAll();
    const actions = allLogs.map((l) => l.action);

    // 確認關鍵審計事件都有記錄
    expect(actions).toContain('spec_generated');
    expect(actions).toContain('spec_confirmed');
    expect(actions).toContain('project_published');
    expect(actions).toContain('contract_generated');
    expect(actions).toContain('contract_signed');
    expect(actions).toContain('milestone_created');
    expect(actions).toContain('milestone_funded');
    expect(actions).toContain('delivery_submitted');
    expect(actions).toContain('checklist_updated');
    expect(actions).toContain('milestone_approved');
    expect(actions).toContain('payment_released');

    // contract_signed 應有兩筆（雙方各一）
    const signLogs = allLogs.filter((l) => l.action === 'contract_signed');
    expect(signLogs).toHaveLength(2);

    console.log(`✅ Full lifecycle complete! ${allLogs.length} audit logs generated.`);
  });

  // ════════════════════════════════════════════════════════
  // Revision Path: 修改請求流程
  // ════════════════════════════════════════════════════════

  it('Revision Path: submit → revision request → re-submit → approve', async () => {
    // Setup: project with milestone in funded state
    const PROJECT_ID = 'proj_revision';
    MilestoneService._seedProject({
      id: PROJECT_ID, client_id: CLIENT, freelancer_id: FREELANCER,
      status: 'in_progress', contract_status: 'active',
      freelancer_stripe_account_id: `acct_${FREELANCER}`,
    });

    const ms = await MilestoneService.create(PROJECT_ID, CLIENT, {
      title: 'API 開發',
      description: '建立 REST API',
      amount: 8000,
      checklist: ['CRUD 端點', 'Auth 中間件', 'Error handling'],
    });
    await MilestoneService.markFunded(ms.id, 'pi_rev_test');

    // First submission
    await MilestoneService.submitDelivery(ms.id, FREELANCER, {
      file_name: 'api-v1.zip', file_size: 1024, file_type: 'application/zip',
      description: 'First attempt',
    });

    // Client checks 2/3, finds issue
    await MilestoneService.updateChecklist(ms.id, CLIENT, { item_index: 0, checked: true });
    await MilestoneService.updateChecklist(ms.id, CLIENT, { item_index: 1, checked: true });
    // item_index: 2 stays unchecked → red light

    // Request revision
    const revised = await MilestoneService.requestRevision(ms.id, CLIENT, {
      reason: 'Error handling 不符合規格，缺少自定義錯誤類別',
    });
    expect(revised.status).toBe('funded'); // Back to funded
    expect(revised.checklist.every((c) => !c.checked)).toBe(true); // Reset

    // Second submission
    const resubmitted = await MilestoneService.submitDelivery(ms.id, FREELANCER, {
      file_name: 'api-v2.zip', file_size: 2048, file_type: 'application/zip',
      description: 'Fixed error handling',
    });
    expect(resubmitted.status).toBe('submitted');

    // Check all items → approve
    for (let i = 0; i < 3; i++) {
      await MilestoneService.updateChecklist(ms.id, CLIENT, { item_index: i, checked: true });
    }
    const result = await MilestoneService.approveMilestone(ms.id, CLIENT);
    expect(result.milestone.status).toBe('approved');

    // Verify audit trail shows the revision
    const logs = AuditService._getAll();
    expect(logs.find((l) => l.action === 'milestone_revision_requested')).toBeDefined();
    const submitLogs = logs.filter((l) => l.action === 'delivery_submitted');
    expect(submitLogs).toHaveLength(2); // Two submissions
  });

  // ════════════════════════════════════════════════════════
  // Dispute Path: 爭議流程
  // ════════════════════════════════════════════════════════

  it('Dispute Path: submit → dispute → (admin resolves with partial refund)', async () => {
    const PROJECT_ID = 'proj_dispute';
    MilestoneService._seedProject({
      id: PROJECT_ID, client_id: CLIENT, freelancer_id: FREELANCER,
      status: 'in_progress', contract_status: 'active',
      freelancer_stripe_account_id: `acct_${FREELANCER}`,
    });

    const ms = await MilestoneService.create(PROJECT_ID, CLIENT, {
      title: 'UI 開發',
      description: '設計實作前端介面',
      amount: 10000,
      checklist: ['首頁設計', 'RWD 支援'],
    });
    await MilestoneService.markFunded(ms.id, 'pi_dispute_test');
    await EscrowService.recordDeposit(CLIENT, ms.id, 10000, 'pi_dispute_test');

    // Freelancer submits
    await MilestoneService.submitDelivery(ms.id, FREELANCER, {
      file_name: 'ui-v1.zip', file_size: 4096, file_type: 'application/zip',
      description: 'UI delivery',
    });

    // Client raises dispute
    const disputed = await MilestoneService.raiseDispute(ms.id, CLIENT, {
      type: 'delivery_not_matching_spec',
      description: '交付物與規格書嚴重不符',
      evidence_urls: ['https://evidence.example.com/screenshot1.png'],
    });
    expect(disputed.status).toBe('dispute');

    // Admin resolves: partial refund (60% to client, 40% released to freelancer)
    const escrowId = `esc_${ms.id.replace('mile_', '')}`;

    // Refund 60%
    const refundTxn = await EscrowService.refundEscrow(escrowId, 'admin', {
      client_id: CLIENT,
      amount: 6000,
      reason: 'Dispute resolution: partial refund 60%',
    });
    expect(refundTxn.type).toBe('refund');

    // Release 40%
    const releaseTxn = await EscrowService.releaseEscrow(escrowId, 'admin', {
      client_id: CLIENT,
      freelancer_id: FREELANCER,
      amount: 4000,
    });
    expect(releaseTxn.type).toBe('release');

    // Verify balances
    const clientBal = await EscrowService.getBalance(CLIENT);
    expect(clientBal.pending).toBe(0);
    expect(clientBal.available).toBe(6000);

    const freelancerBal = await EscrowService.getBalance(FREELANCER);
    expect(freelancerBal.available).toBe(4000);

    // Verify dispute in audit logs
    const logs = AuditService._getAll();
    expect(logs.find((l) => l.action === 'dispute_raised')).toBeDefined();
  });

  // ════════════════════════════════════════════════════════
  // Multi-Milestone: 多里程碑並行
  // ════════════════════════════════════════════════════════

  it('Multi-Milestone: complete 3 milestones with different states', async () => {
    const PROJECT_ID = 'proj_multi';
    MilestoneService._seedProject({
      id: PROJECT_ID, client_id: CLIENT, freelancer_id: FREELANCER,
      status: 'in_progress', contract_status: 'active',
      freelancer_stripe_account_id: `acct_${FREELANCER}`,
    });

    // Create 3 milestones
    const ms1 = await MilestoneService.create(PROJECT_ID, CLIENT, {
      title: 'Phase 1: Auth', description: 'Auth module', amount: 5000,
      checklist: ['Login', 'Register'],
    });
    const ms2 = await MilestoneService.create(PROJECT_ID, CLIENT, {
      title: 'Phase 2: Dashboard', description: 'Dashboard', amount: 8000,
      checklist: ['Charts', 'Tables'],
    });
    const ms3 = await MilestoneService.create(PROJECT_ID, CLIENT, {
      title: 'Phase 3: API', description: 'API endpoints', amount: 12000,
      checklist: ['REST endpoints', 'Documentation'],
    });

    // MS1: Complete full lifecycle
    await MilestoneService.markFunded(ms1.id, 'pi_m1');
    await EscrowService.recordDeposit(CLIENT, ms1.id, 5000, 'pi_m1');
    await MilestoneService.submitDelivery(ms1.id, FREELANCER, {
      file_name: 'auth.zip', file_size: 1024, file_type: 'application/zip', description: 'Auth',
    });
    for (let i = 0; i < 2; i++) {
      await MilestoneService.updateChecklist(ms1.id, CLIENT, { item_index: i, checked: true });
    }
    const r1 = await MilestoneService.approveMilestone(ms1.id, CLIENT);
    await EscrowService.recordRelease(CLIENT, FREELANCER, ms1.id, 5000, r1.transfer.stripe_transfer_id);

    // MS2: Fund + submit, still in review
    await MilestoneService.markFunded(ms2.id, 'pi_m2');
    await EscrowService.recordDeposit(CLIENT, ms2.id, 8000, 'pi_m2');
    await MilestoneService.submitDelivery(ms2.id, FREELANCER, {
      file_name: 'dashboard.zip', file_size: 2048, file_type: 'application/zip', description: 'Dashboard',
    });

    // MS3: Still pending (not yet funded)

    // Verify states
    const m1 = MilestoneService._getMilestone(ms1.id);
    const m2 = MilestoneService._getMilestone(ms2.id);
    const m3 = MilestoneService._getMilestone(ms3.id);
    expect(m1?.status).toBe('approved');
    expect(m2?.status).toBe('submitted');
    expect(m3?.status).toBe('pending');

    // Verify escrow balances
    const clientBal = await EscrowService.getBalance(CLIENT);
    expect(clientBal.pending).toBe(8000); // Only ms2 still held

    const freelancerBal = await EscrowService.getBalance(FREELANCER);
    expect(freelancerBal.available).toBe(5000); // Only ms1 released

    // Verify transaction count
    const txns = await EscrowService.getTransactions(CLIENT);
    expect(txns.data.length).toBeGreaterThanOrEqual(3); // 2 deposits + 1 release
  });

  // ════════════════════════════════════════════════════════
  // Authorization: 權限隔離
  // ════════════════════════════════════════════════════════

  it('Authorization: outsider cannot access project resources', async () => {
    const PROJECT_ID = 'proj_auth';
    MilestoneService._seedProject({
      id: PROJECT_ID, client_id: CLIENT, freelancer_id: FREELANCER,
      status: 'in_progress', contract_status: 'active',
      freelancer_stripe_account_id: `acct_${FREELANCER}`,
    });
    ContractService._seedProject({
      id: PROJECT_ID, client_id: CLIENT, freelancer_id: FREELANCER,
    });

    // Create resources
    const ms = await MilestoneService.create(PROJECT_ID, CLIENT, {
      title: 'Test', description: 'Test', amount: 1000, checklist: ['Check'],
    });
    const contract = await ContractService.generate(PROJECT_ID, CLIENT);

    // Outsider cannot fund
    await expect(
      MilestoneService.fundMilestone(ms.id, OUTSIDER)
    ).rejects.toThrow();

    // Outsider cannot submit
    await MilestoneService.markFunded(ms.id, 'pi_test');
    await expect(
      MilestoneService.submitDelivery(ms.id, OUTSIDER, {
        file_name: 't.zip', file_size: 1, file_type: 'application/zip', description: '',
      })
    ).rejects.toThrow();

    // Outsider cannot sign contract
    await expect(
      ContractService.sign(contract.id, OUTSIDER, { agreed_to_terms: true })
    ).rejects.toThrow();

    // Outsider cannot view contract
    await expect(
      ContractService.getById(contract.id, OUTSIDER)
    ).rejects.toThrow();

    // Outsider cannot download contract
    await expect(
      ContractService.generateDownloadData(contract.id, OUTSIDER)
    ).rejects.toThrow();
  });

  // ════════════════════════════════════════════════════════
  // Audit Completeness: 審計完整性
  // ════════════════════════════════════════════════════════

  it('Audit: every critical action generates an audit log', async () => {
    const PROJECT_ID = 'proj_audit';
    MilestoneService._seedProject({
      id: PROJECT_ID, client_id: CLIENT, freelancer_id: FREELANCER,
      status: 'in_progress', contract_status: 'active',
      freelancer_stripe_account_id: `acct_${FREELANCER}`,
    });
    SpecService._seedProject({
      id: PROJECT_ID, client_id: CLIENT, freelancer_id: FREELANCER, status: 'draft',
    });
    ContractService._seedProject({
      id: PROJECT_ID, client_id: CLIENT, freelancer_id: FREELANCER,
    });

    // Execute all auditable actions
    await SpecService.generate(PROJECT_ID, CLIENT, { description: 'test' });
    const spec = await SpecService.generate(PROJECT_ID, CLIENT, { description: 'v2' });
    await SpecService.confirm(spec.id, CLIENT);

    const contract = await ContractService.generate(PROJECT_ID, CLIENT);
    await ContractService.sign(contract.id, CLIENT, { agreed_to_terms: true });
    await ContractService.sign(contract.id, FREELANCER, { agreed_to_terms: true });

    const ms = await MilestoneService.create(PROJECT_ID, CLIENT, {
      title: 'Audit Test', description: 'x', amount: 1000, checklist: ['A'],
    });
    await MilestoneService.markFunded(ms.id, 'pi_audit');
    await MilestoneService.submitDelivery(ms.id, FREELANCER, {
      file_name: 't.zip', file_size: 1, file_type: 'application/zip', description: 'x',
    });
    await MilestoneService.updateChecklist(ms.id, CLIENT, { item_index: 0, checked: true });
    await MilestoneService.approveMilestone(ms.id, CLIENT);

    // Validate audit log count and coverage
    const logs = AuditService._getAll();
    const uniqueActions = [...new Set(logs.map((l) => l.action))];

    // At minimum these actions must be logged:
    const requiredActions = [
      'spec_generated',
      'spec_confirmed',
      'contract_generated',
      'contract_signed',
      'milestone_created',
      'milestone_funded',
      'delivery_submitted',
      'checklist_updated',
      'milestone_approved',
      'payment_released',
    ];

    for (const action of requiredActions) {
      expect(uniqueActions).toContain(action);
    }

    // Every log has required fields
    for (const log of logs) {
      expect(log.id).toBeDefined();
      expect(log.project_id).toBe(PROJECT_ID);
      expect(log.user_id).toBeDefined();
      expect(log.action).toBeDefined();
      expect(log.timestamp).toBeDefined();
    }

    console.log(`✅ Audit completeness verified: ${logs.length} logs, ${uniqueActions.length} unique actions`);
  });
});
