// ============================================================
// TrustCase - SpecService 整合測試
// 對應: TrustCase_Module_Specification.md §模組 2
// 對應 BDD: epic_spec.feature (US-SPEC-001, US-SPEC-002)
//
// 測試覆蓋:
//   - AI 規格生成 (mock)
//   - 規格確認 (draft → confirmed)
//   - 版本管理
//   - AI 對話 (chat)
//   - AI 估價 (estimate)
// ============================================================

import { describe, it, expect, beforeEach } from 'vitest';
import { SpecService } from '@/services/spec.service';
import { AuditService } from '@/services/audit.service';

const CLIENT = 'user_client_001';
const PROJECT_ID = 'proj_test_001';

function seedProject() {
  SpecService._seedProject({
    id: PROJECT_ID,
    client_id: CLIENT,
    freelancer_id: null,
    status: 'draft',
  });
}

describe('SpecService', () => {
  beforeEach(() => {
    SpecService._clear();
    AuditService._clear();
    seedProject();
  });

  // ── Generate ─────────────────────────────────────────────

  describe('generate', () => {
    it('generates spec with user stories from prompt', async () => {
      const spec = await SpecService.generate(PROJECT_ID, CLIENT, {
        prompt: '建立一個電商平台，支援商品上架與購物車功能',
      });

      expect(spec.id).toMatch(/^spec_/);
      expect(spec.status).toBe('draft');
      expect(spec.version).toBe(1);
      expect(spec.content.user_stories).toBeDefined();
      expect(spec.content.user_stories.length).toBeGreaterThan(0);

      // Each user story has required fields
      const story = spec.content.user_stories[0];
      expect(story).toHaveProperty('title');
      expect(story).toHaveProperty('acceptance_criteria');
    });

    it('increments version on regeneration', async () => {
      const v1 = await SpecService.generate(PROJECT_ID, CLIENT, { description: 'First version' });
      const v2 = await SpecService.generate(PROJECT_ID, CLIENT, { description: 'Updated version' });

      expect(v1.version).toBe(1);
      expect(v2.version).toBe(2);
      expect(v1.id).not.toBe(v2.id);
    });

    it('generates audit log', async () => {
      await SpecService.generate(PROJECT_ID, CLIENT, { description: 'test' });
      const logs = AuditService._getAll();
      expect(logs.find((l) => l.action === 'spec_generated')).toBeDefined();
    });
  });

  // ── Confirm ──────────────────────────────────────────────

  describe('confirm', () => {
    it('transitions draft → confirmed', async () => {
      const spec = await SpecService.generate(PROJECT_ID, CLIENT, { description: 'test' });
      const confirmed = await SpecService.confirm(spec.id, CLIENT);

      expect(confirmed.status).toBe('confirmed');
    });

    it('rejects confirming already-confirmed spec', async () => {
      const spec = await SpecService.generate(PROJECT_ID, CLIENT, { description: 'test' });
      await SpecService.confirm(spec.id, CLIENT);

      await expect(
        SpecService.confirm(spec.id, CLIENT)
      ).rejects.toThrow();
    });

    it('generates audit log', async () => {
      const spec = await SpecService.generate(PROJECT_ID, CLIENT, { description: 'test' });
      await SpecService.confirm(spec.id, CLIENT);

      const logs = AuditService._getAll();
      expect(logs.find((l) => l.action === 'spec_confirmed')).toBeDefined();
    });
  });

  // ── Query ────────────────────────────────────────────────

  describe('query', () => {
    it('getById returns spec', async () => {
      const spec = await SpecService.generate(PROJECT_ID, CLIENT, { description: 'test' });
      const found = await SpecService.getById(spec.id);
      expect(found?.id).toBe(spec.id);
    });

    it('getByProject returns all versions', async () => {
      await SpecService.generate(PROJECT_ID, CLIENT, { description: 'v1' });
      await SpecService.generate(PROJECT_ID, CLIENT, { description: 'v2' });

      const specs = await SpecService.getByProject(PROJECT_ID);
      expect(specs).toHaveLength(2);
    });

    it('getLatestByProject returns newest version', async () => {
      await SpecService.generate(PROJECT_ID, CLIENT, { description: 'v1' });
      await SpecService.generate(PROJECT_ID, CLIENT, { description: 'v2' });

      const latest = await SpecService.getLatestByProject(PROJECT_ID);
      expect(latest?.version).toBe(2);
    });
  });

  // ── Chat ─────────────────────────────────────────────────

  describe('chat', () => {
    it('returns reply with suggestions', async () => {
      const result = await SpecService.chat(CLIENT, {
        project_id: PROJECT_ID,
        message: '我需要用戶登入功能嗎？',
      });

      expect(result.reply).toBeDefined();
      expect(result.reply.length).toBeGreaterThan(0);
      expect(result.suggestions).toBeDefined();
      expect(Array.isArray(result.suggestions)).toBe(true);
    });

    it('handles auth-related questions', async () => {
      const result = await SpecService.chat(CLIENT, {
        project_id: PROJECT_ID,
        message: '如何處理 OAuth 登入？',
      });

      expect(result.reply).toBeDefined();
    });

    it('handles payment-related questions', async () => {
      const result = await SpecService.chat(CLIENT, {
        project_id: PROJECT_ID,
        message: '我們需要支援信用卡付款和行動支付',
      });

      expect(result.reply).toBeDefined();
    });
  });

  // ── Estimate ─────────────────────────────────────────────

  describe('estimate', () => {
    it('returns cost estimate with breakdown', async () => {
      const spec = await SpecService.generate(PROJECT_ID, CLIENT, { description: 'A web app' });

      const estimate = await SpecService.estimate(CLIENT, {
        spec_id: spec.id,
      });

      expect(estimate.hours_min).toBeLessThan(estimate.hours_max);
      expect(estimate.budget_min).toBeLessThan(estimate.budget_max);
      expect(estimate.confidence).toBeGreaterThanOrEqual(0);
      expect(estimate.confidence).toBeLessThanOrEqual(1);
      expect(estimate.breakdown).toBeDefined();
      expect(estimate.breakdown.length).toBeGreaterThan(0);

      // Breakdown item structure
      const item = estimate.breakdown[0];
      expect(item).toHaveProperty('category');
      expect(item).toHaveProperty('hours');
      expect(item).toHaveProperty('cost');
    });
  });
});
