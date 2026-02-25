// ============================================================
// TrustCase - ContractService 整合測試
// 對應: TrustCase_Module_Specification.md §模組 4
// 對應 BDD: epic_spec.feature (US-SPEC-003 合約簽署)
//
// 測試覆蓋:
//   - 合約生成 (draft)
//   - 單方簽署 (draft → pending)
//   - 雙方簽署 (pending → active)
//   - 重複簽署防護
//   - 非參與者防護
//   - content_hash 完整性
//   - 合約列表查詢
//   - PDF 下載資料生成
// ============================================================

import { describe, it, expect, beforeEach } from 'vitest';
import { ContractService } from '@/services/contract.service';
import { AuditService } from '@/services/audit.service';

const CLIENT = 'user_client_001';
const FREELANCER = 'user_freelancer_001';
const OUTSIDER = 'user_outsider_001';
const PROJECT_ID = 'proj_test_001';

function seedProject() {
  ContractService._seedProject({
    id: PROJECT_ID,
    client_id: CLIENT,
    freelancer_id: FREELANCER,
  });
}

describe('ContractService', () => {
  beforeEach(() => {
    ContractService._clear();
    AuditService._clear();
    seedProject();
  });

  // ── Generate ─────────────────────────────────────────────

  describe('generate', () => {
    it('creates draft contract with content hash', async () => {
      const contract = await ContractService.generate(PROJECT_ID, CLIENT);

      expect(contract.id).toMatch(/^cont_/);
      expect(contract.status).toBe('draft');
      expect(contract.project_id).toBe(PROJECT_ID);
      expect(contract.content_hash).toMatch(/^sha256:/);
      expect(contract.terms).toBeDefined();
      expect(contract.signatures).toEqual({});
    });

    it('accepts custom terms', async () => {
      const terms = {
        scope: 'Build a web app',
        payment_terms: 'Net 30',
        ip_assignment: 'license',
        dispute_resolution: 'Arbitration',
        warranty_period: '90 days',
      };
      const contract = await ContractService.generate(PROJECT_ID, CLIENT, terms);
      expect(contract.terms).toEqual(terms);
    });

    it('generates audit log', async () => {
      await ContractService.generate(PROJECT_ID, CLIENT);
      const logs = AuditService._getAll();
      expect(logs.find((l) => l.action === 'contract_generated')).toBeDefined();
    });

    it('rejects non-client', async () => {
      await expect(
        ContractService.generate(PROJECT_ID, FREELANCER)
      ).rejects.toThrow('Only the project client');
    });

    it('rejects duplicate active contract', async () => {
      const c = await ContractService.generate(PROJECT_ID, CLIENT);
      // Sign both sides to make it active
      await ContractService.sign(c.id, CLIENT, { agreed_to_terms: true });
      await ContractService.sign(c.id, FREELANCER, { agreed_to_terms: true });

      await expect(
        ContractService.generate(PROJECT_ID, CLIENT)
      ).rejects.toThrow('active contract already exists');
    });

    it('rejects nonexistent project', async () => {
      await expect(
        ContractService.generate('proj_nonexistent', CLIENT)
      ).rejects.toThrow('Project');
    });
  });

  // ── Sign ─────────────────────────────────────────────────

  describe('sign', () => {
    it('client sign → draft to pending', async () => {
      const contract = await ContractService.generate(PROJECT_ID, CLIENT);
      const signed = await ContractService.sign(contract.id, CLIENT, {
        agreed_to_terms: true,
        ip_address: '192.168.1.1',
      });

      expect(signed.status).toBe('pending');
      expect(signed.signatures.client).toBeDefined();
      expect(signed.signatures.client!.ip_address).toBe('192.168.1.1');
      expect(signed.client_signed_at).toBeDefined();
      expect(signed.signatures.freelancer).toBeUndefined();
    });

    it('both sign → active', async () => {
      const contract = await ContractService.generate(PROJECT_ID, CLIENT);
      await ContractService.sign(contract.id, CLIENT, { agreed_to_terms: true });
      const active = await ContractService.sign(contract.id, FREELANCER, { agreed_to_terms: true });

      expect(active.status).toBe('active');
      expect(active.signatures.client).toBeDefined();
      expect(active.signatures.freelancer).toBeDefined();
      expect(active.freelancer_signed_at).toBeDefined();
    });

    it('rejects without agreed_to_terms', async () => {
      const contract = await ContractService.generate(PROJECT_ID, CLIENT);
      await expect(
        ContractService.sign(contract.id, CLIENT, { agreed_to_terms: false })
      ).rejects.toThrow('Must agree to terms');
    });

    it('rejects duplicate signature from same party', async () => {
      const contract = await ContractService.generate(PROJECT_ID, CLIENT);
      await ContractService.sign(contract.id, CLIENT, { agreed_to_terms: true });

      await expect(
        ContractService.sign(contract.id, CLIENT, { agreed_to_terms: true })
      ).rejects.toThrow('already signed');
    });

    it('rejects outsider signing', async () => {
      const contract = await ContractService.generate(PROJECT_ID, CLIENT);
      await expect(
        ContractService.sign(contract.id, OUTSIDER, { agreed_to_terms: true })
      ).rejects.toThrow('Only project participants');
    });

    it('rejects signing active contract', async () => {
      const contract = await ContractService.generate(PROJECT_ID, CLIENT);
      await ContractService.sign(contract.id, CLIENT, { agreed_to_terms: true });
      await ContractService.sign(contract.id, FREELANCER, { agreed_to_terms: true });

      // Create a new user to attempt signing
      await expect(
        ContractService.sign(contract.id, CLIENT, { agreed_to_terms: true })
      ).rejects.toThrow(); // Cannot sign active contract
    });

    it('generates audit log for each signature', async () => {
      const contract = await ContractService.generate(PROJECT_ID, CLIENT);
      await ContractService.sign(contract.id, CLIENT, { agreed_to_terms: true });
      await ContractService.sign(contract.id, FREELANCER, { agreed_to_terms: true });

      const signLogs = AuditService._getAll().filter((l) => l.action === 'contract_signed');
      expect(signLogs).toHaveLength(2);
      expect(signLogs[0].payload.role).not.toBe(signLogs[1].payload.role);
    });
  });

  // ── Content Hash ─────────────────────────────────────────

  describe('content integrity', () => {
    it('same terms produce same hash', async () => {
      const c1 = await ContractService.generate(PROJECT_ID, CLIENT);
      ContractService._clear();
      seedProject();
      const c2 = await ContractService.generate(PROJECT_ID, CLIENT);

      expect(c1.content_hash).toBe(c2.content_hash);
    });

    it('different terms produce different hash', async () => {
      const c1 = await ContractService.generate(PROJECT_ID, CLIENT, { scope: 'A' });
      ContractService._clear();
      seedProject();
      const c2 = await ContractService.generate(PROJECT_ID, CLIENT, { scope: 'B' });

      expect(c1.content_hash).not.toBe(c2.content_hash);
    });
  });

  // ── Query ────────────────────────────────────────────────

  describe('getById', () => {
    it('returns contract with auth check', async () => {
      const contract = await ContractService.generate(PROJECT_ID, CLIENT);
      const result = await ContractService.getById(contract.id, CLIENT);
      expect(result?.id).toBe(contract.id);
    });

    it('rejects outsider access', async () => {
      const contract = await ContractService.generate(PROJECT_ID, CLIENT);
      await expect(
        ContractService.getById(contract.id, OUTSIDER)
      ).rejects.toThrow('Only project participants');
    });

    it('returns null for nonexistent', async () => {
      const result = await ContractService.getById('cont_nonexistent');
      expect(result).toBeNull();
    });
  });

  describe('listByUser', () => {
    it('returns user contracts', async () => {
      await ContractService.generate(PROJECT_ID, CLIENT);

      const result = await ContractService.listByUser(CLIENT);
      expect(result.data).toHaveLength(1);
    });

    it('filters by status', async () => {
      const c = await ContractService.generate(PROJECT_ID, CLIENT);
      await ContractService.sign(c.id, CLIENT, { agreed_to_terms: true });

      const drafts = await ContractService.listByUser(CLIENT, { status: 'draft' });
      expect(drafts.data).toHaveLength(0);

      const pending = await ContractService.listByUser(CLIENT, { status: 'pending' });
      expect(pending.data).toHaveLength(1);
    });

    it('returns empty for user with no contracts', async () => {
      const result = await ContractService.listByUser(OUTSIDER);
      expect(result.data).toHaveLength(0);
    });
  });

  // ── Download ─────────────────────────────────────────────

  describe('generateDownloadData', () => {
    it('returns PDF download data', async () => {
      const contract = await ContractService.generate(PROJECT_ID, CLIENT);
      const dl = await ContractService.generateDownloadData(contract.id, CLIENT);

      expect(dl.contract_id).toBe(contract.id);
      expect(dl.file_name).toContain('.pdf');
      expect(dl.content_type).toBe('application/pdf');
      expect(dl.download_url).toContain('https://');
      expect(dl.content_hash).toBe(contract.content_hash);
      expect(dl.contract_data.terms).toBeDefined();
      expect(dl.contract_data.status).toBe('draft');
    });

    it('rejects outsider download', async () => {
      const contract = await ContractService.generate(PROJECT_ID, CLIENT);
      await expect(
        ContractService.generateDownloadData(contract.id, OUTSIDER)
      ).rejects.toThrow('Only project participants');
    });

    it('rejects nonexistent contract', async () => {
      await expect(
        ContractService.generateDownloadData('cont_fake', CLIENT)
      ).rejects.toThrow('Contract');
    });
  });
});
