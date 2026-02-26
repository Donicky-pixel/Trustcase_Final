// ============================================================
// TrustCase - IntakeService 整合測試
// 對應: TrustCase_PRD.md §史詩 2 - AI 規格化
// 對應 BDD: epic_spec.feature (US-SPEC-001)
//
// 測試覆蓋:
//   - analyze(): 電商/外送/SaaS/chatbot/課程/預約 模板匹配
//   - analyze(): 未知類型 → generic fallback
//   - analyze(): 驗證輸出結構完整性
//   - analyze(): input 太短 → 拒絕
//   - apply(): 一鍵建案流程
//   - getById(): 查詢結果
// ============================================================

import { describe, it, expect, beforeEach } from 'vitest';
import { IntakeService } from '@/services/intake.service';
import { AuditService } from '@/services/audit.service';

const USER = 'user_client_001';

describe('IntakeService', () => {
  beforeEach(() => {
    IntakeService._clear();
    AuditService._clear();
  });

  // ── analyze() — Template Matching ────────────────────────

  describe('analyze - template matching', () => {
    const templates = [
      { input: '我想開發一個電商網站', expectedType: 'web', expectedName: '全方位電商平台' },
      { input: '做一個類似 Uber Eats 的外送 App', expectedType: 'mobile', expectedName: '即時外送平台' },
      { input: '幫我做一個 SaaS 的專案管理工具', expectedType: 'web', expectedName: 'SaaS 專案管理工具' },
      { input: '我想要一個 AI 客服聊天機器人', expectedType: 'ai', expectedName: 'AI 智能客服系統' },
      { input: '做一個線上課程平台，類似 Udemy', expectedType: 'web', expectedName: '線上學習平台' },
      { input: '我需要一個診所預約掛號系統', expectedType: 'web', expectedName: '線上預約管理系統' },
    ];

    templates.forEach(({ input, expectedType, expectedName }) => {
      it(`"${input}" → ${expectedName}`, async () => {
        const result = await IntakeService.analyze(USER, { input });

        expect(result.intake_id).toMatch(/^intk_/);
        expect(result.project_name).toBe(expectedName);
        expect(result.project_type).toBe(expectedType);
        expect(result.model).toContain('template');
      });
    });
  });

  // ── analyze() — Generic Fallback ─────────────────────────

  describe('analyze - generic fallback', () => {
    it('unknown input → generic result with guidance', async () => {
      const result = await IntakeService.analyze(USER, {
        input: '我想做一個很酷的東西',
      });

      expect(result.project_type).toBe('other');
      expect(result.model).toContain('generic');
      expect(result.description).toContain('目標用戶');
      expect(result.description).toContain('核心功能');
    });
  });

  // ── analyze() — Output Structure Validation ──────────────

  describe('analyze - output structure', () => {
    it('contains all required fields', async () => {
      const result = await IntakeService.analyze(USER, { input: '我想開發一個電商網站' });

      // 基本資訊
      expect(result.intake_id).toBeDefined();
      expect(result.project_name).toBeDefined();
      expect(result.project_type).toBeDefined();
      expect(result.description.length).toBeGreaterThan(50);
      expect(result.difficulty).toBeDefined();
      expect(result.estimated_timeline).toBeDefined();

      // 技能 & 預算
      expect(result.required_skills.length).toBeGreaterThanOrEqual(5);
      expect(result.budget_range.min).toBeLessThan(result.budget_range.max);
      expect(result.budget_range.currency).toBe('USD');

      // User Stories
      expect(result.user_stories.length).toBeGreaterThanOrEqual(3);
      result.user_stories.forEach((s) => {
        expect(s.title).toBeDefined();
        expect(s.story).toContain('身為');
        expect(s.acceptance_criteria.length).toBeGreaterThan(0);
      });

      // Milestones
      expect(result.suggested_milestones.length).toBeGreaterThanOrEqual(3);
      const totalPct = result.suggested_milestones.reduce((sum, m) => sum + m.percentage, 0);
      expect(totalPct).toBe(100);

      // 風險
      expect(result.risk_factors.length).toBeGreaterThanOrEqual(2);

      // 中繼資料
      expect(result.content_hash).toMatch(/^sha256:/);
      expect(result.generated_at).toBeDefined();
      expect(result.model).toBeDefined();
    });

    it('respects preferred_budget override', async () => {
      const result = await IntakeService.analyze(USER, {
        input: '電商網站',
        preferred_budget: { min: 50000, max: 100000 },
      });

      expect(result.budget_range.min).toBe(50000);
      expect(result.budget_range.max).toBe(100000);
    });

    it('same input → same content_hash', async () => {
      const r1 = await IntakeService.analyze(USER, { input: '我想做電商' });
      IntakeService._clear();
      const r2 = await IntakeService.analyze(USER, { input: '我想做電商' });

      expect(r1.content_hash).toBe(r2.content_hash);
    });
  });

  // ── analyze() — Validation ───────────────────────────────

  describe('analyze - validation', () => {
    it('rejects empty input', async () => {
      await expect(
        IntakeService.analyze(USER, { input: '' })
      ).rejects.toThrow('Missing required parameter: input');
    });

    it('rejects too short input', async () => {
      await expect(
        IntakeService.analyze(USER, { input: 'x' })
      ).rejects.toThrow('input');
    });
  });

  // ── analyze() — Audit ────────────────────────────────────

  describe('analyze - audit', () => {
    it('logs project_intake_analyzed', async () => {
      await IntakeService.analyze(USER, { input: '電商網站' });

      const logs = AuditService._getAll();
      const intake = logs.find((l) => l.action === 'project_intake_analyzed');
      expect(intake).toBeDefined();
      expect(intake!.payload.project_type).toBe('web');
      expect(intake!.payload.content_hash).toMatch(/^sha256:/);
    });
  });

  // ── getById() ────────────────────────────────────────────

  describe('getById', () => {
    it('returns result after analyze', async () => {
      const result = await IntakeService.analyze(USER, { input: '電商網站' });
      const found = await IntakeService.getById(result.intake_id);

      expect(found).not.toBeNull();
      expect(found!.intake_id).toBe(result.intake_id);
    });

    it('returns null for nonexistent', async () => {
      const found = await IntakeService.getById('intk_nonexistent');
      expect(found).toBeNull();
    });
  });

  // ── apply() ──────────────────────────────────────────────

  describe('apply', () => {
    it('creates project + spec + milestones from intake result', async () => {
      // Mock service resolvers
      let createdProject: any;
      let createdSpec: any;
      const createdMilestones: any[] = [];

      IntakeService.setResolvers({
        createProject: async (userId, data) => {
          createdProject = { id: 'proj_test_001', ...data };
          return createdProject;
        },
        generateSpec: async (projectId, userId, data) => {
          createdSpec = { id: 'spec_test_001', project_id: projectId };
          return createdSpec;
        },
        createMilestone: async (projectId, userId, data) => {
          const ms = { id: `mile_test_${createdMilestones.length + 1}`, ...data };
          createdMilestones.push(ms);
          return ms;
        },
      });

      // Analyze first
      const intake = await IntakeService.analyze(USER, { input: '我想開發一個電商網站' });

      // Apply
      const result = await IntakeService.apply(intake.intake_id, USER);

      expect(result.project_id).toBe('proj_test_001');
      expect(result.spec_id).toBe('spec_test_001');
      expect(result.milestone_ids.length).toBeGreaterThanOrEqual(3);
      expect(result.message).toContain('電商平台');

      // Verify downstream calls
      expect(createdProject.title).toContain('電商平台');
      expect(createdProject.budget_min).toBeGreaterThan(0);
      expect(createdSpec.project_id).toBe('proj_test_001');
      expect(createdMilestones.length).toBeGreaterThanOrEqual(3);

      // Milestones should have amounts
      createdMilestones.forEach((ms) => {
        expect(ms.amount).toBeGreaterThan(0);
        expect(ms.title).toBeDefined();
        expect(ms.checklist.length).toBeGreaterThan(0);
      });

      // Audit
      const logs = AuditService._getAll();
      expect(logs.find((l) => l.action === 'project_intake_applied')).toBeDefined();
    });

    it('rejects nonexistent intake_id', async () => {
      IntakeService.setResolvers({
        createProject: async () => ({ id: 'x' }),
        generateSpec: async () => ({ id: 'x' }),
        createMilestone: async () => ({ id: 'x' }),
      });

      await expect(
        IntakeService.apply('intk_nonexistent', USER)
      ).rejects.toThrow('not found or expired');
    });
  });

  // ── Keyword coverage ─────────────────────────────────────

  describe('keyword variants', () => {
    it('購物 → ecommerce', async () => {
      const r = await IntakeService.analyze(USER, { input: '我要做一個網路購物平台' });
      expect(r.project_name).toContain('電商');
    });

    it('food delivery → delivery', async () => {
      const r = await IntakeService.analyze(USER, { input: 'I want a food delivery app' });
      expect(r.project_name).toContain('外送');
    });

    it('看板 Kanban → saas', async () => {
      const r = await IntakeService.analyze(USER, { input: '做一個看板管理系統' });
      expect(r.project_name).toContain('SaaS');
    });

    it('美髮預約 → booking', async () => {
      const r = await IntakeService.analyze(USER, { input: '幫我美髮店做一個預約系統' });
      expect(r.project_name).toContain('預約');
    });
  });
});
