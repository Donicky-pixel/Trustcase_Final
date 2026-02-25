// ============================================================
// TrustCase - SpecService
// 對應: TrustCase_Module_Specification.md §模組 3
// 對應 BDD: epic_spec.feature
//
// Phase 0: Mock AI responses
// Phase 1: Forward to FastAPI AI Worker
// ============================================================

import { randomUUID, createHash } from 'crypto';
import { NotFoundError, ForbiddenError, StateConflictError, MissingParameterError } from '../lib/errors';
import { AuditService } from './audit.service';

interface SpecRecord {
  id: string;
  project_id: string;
  description: string;
  spec_json: {
    user_stories: Array<{
      id: string;
      title: string;
      description: string;
      acceptance_criteria: string[];
      estimated_hours: number;
    }>;
    total_estimated_hours: number;
    suggested_budget_range: { min: number; max: number };
  };
  content_hash: string;
  status: 'draft' | 'confirmed';
  version: number;
  created_at: string;
  confirmed_at: string | null;
}

interface ProjectStub {
  id: string;
  client_id: string;
  status: string;
  spec_id: string | null;
}

const specs = new Map<string, SpecRecord>();
const projectStore = new Map<string, ProjectStub>();

function genId(prefix: string): string {
  return `${prefix}_${randomUUID().replace(/-/g, '').slice(0, 16)}`;
}

export const SpecService = {

  /**
   * AI 生成規格書
   *
   * 前置: description 非空
   * 後置: spec_json 包含 user_stories, estimated_hours, budget_range
   */
  async generate(
    projectId: string,
    userId: string,
    data: { description: string; budget_range?: { min: number; max: number }; tech_stack?: string[] }
  ): Promise<SpecRecord> {
    if (!data.description) throw new MissingParameterError('description');

    const project = projectStore.get(projectId);
    if (project && project.client_id !== userId) {
      throw new ForbiddenError('Only the project client can generate specs');
    }

    // Phase 0: Mock AI generation
    // Phase 1: POST to ai-worker /api/v1/spec/generate
    const userStories = [
      {
        id: 'US-001',
        title: '使用者註冊',
        description: 'As a visitor, I want to register an account so that I can use the platform',
        acceptance_criteria: [
          'Given I am on the registration page, When I fill in valid details, Then my account is created',
          'Given I enter an existing email, When I submit, Then I see an error message',
        ],
        estimated_hours: 8,
      },
      {
        id: 'US-002',
        title: '使用者登入',
        description: 'As a registered user, I want to log in so that I can access my dashboard',
        acceptance_criteria: [
          'Given I have a valid account, When I enter correct credentials, Then I am redirected to dashboard',
        ],
        estimated_hours: 4,
      },
      {
        id: 'US-003',
        title: '專案建立',
        description: 'As a client, I want to create a project so that I can start the delivery process',
        acceptance_criteria: [
          'Given I am logged in as a client, When I fill in project details, Then the project is created in draft status',
        ],
        estimated_hours: 12,
      },
    ];

    const totalHours = userStories.reduce((sum, s) => sum + s.estimated_hours, 0);
    const specJson = {
      user_stories: userStories,
      total_estimated_hours: totalHours,
      suggested_budget_range: data.budget_range || { min: totalHours * 30, max: totalHours * 50 },
    };

    const specStr = JSON.stringify(specJson);
    const contentHash = `sha256:${createHash('sha256').update(specStr).digest('hex')}`;

    const existingSpecs = [...specs.values()].filter((s) => s.project_id === projectId);

    const spec: SpecRecord = {
      id: genId('spec'),
      project_id: projectId,
      description: data.description,
      spec_json: specJson,
      content_hash: contentHash,
      status: 'draft',
      version: existingSpecs.length + 1,
      created_at: new Date().toISOString(),
      confirmed_at: null,
    };

    specs.set(spec.id, spec);

    await AuditService.logAction(projectId || 'none', userId, 'spec_generated', {
      spec_id: spec.id,
      content_hash: contentHash,
      total_estimated_hours: totalHours,
      version: spec.version,
    });

    return spec;
  },

  /**
   * 確認規格書
   *
   * 前置: spec 存在, status === 'draft'
   * 後置: status → 'confirmed', confirmed_at 設定
   */
  async confirm(
    specId: string,
    userId: string
  ): Promise<SpecRecord> {
    const spec = specs.get(specId);
    if (!spec) throw new NotFoundError('Specification');

    if (spec.status !== 'draft') {
      throw new StateConflictError(`Spec is already '${spec.status}'`);
    }

    spec.status = 'confirmed';
    spec.confirmed_at = new Date().toISOString();
    specs.set(spec.id, spec);

    await AuditService.logAction(spec.project_id || 'none', userId, 'spec_confirmed', {
      spec_id: spec.id,
      content_hash: spec.content_hash,
    });

    return spec;
  },

  async getById(specId: string): Promise<SpecRecord | null> {
    return specs.get(specId) || null;
  },

  async getByProject(projectId: string): Promise<SpecRecord[]> {
    return [...specs.values()]
      .filter((s) => s.project_id === projectId)
      .sort((a, b) => b.version - a.version);
  },

  /**
   * 取得專案最新規格書
   *
   * 前置: projectId 存在
   * 後置: 返回最新版本的 spec (或 null)
   */
  async getLatestByProject(projectId: string): Promise<SpecRecord | null> {
    const list = [...specs.values()]
      .filter((s) => s.project_id === projectId)
      .sort((a, b) => b.version - a.version);
    return list[0] || null;
  },

  /**
   * AI 需求對話 (Spec Chat)
   *
   * 前置: description 非空
   * 後置: 返回 AI 的追問/建議回覆
   *
   * 對應 BDD: epic_spec.feature US-SPEC-002
   * Phase 0: Mock AI response
   * Phase 1: Forward to FastAPI AI Worker (SSE streaming)
   */
  async chat(
    userId: string,
    data: {
      project_id?: string;
      message: string;
      context?: { description?: string; spec_json?: Record<string, unknown> };
    }
  ): Promise<{
    reply: string;
    suggestions: string[];
    updated_spec_fragment?: Record<string, unknown>;
  }> {
    if (!data.message) throw new MissingParameterError('message');

    // Phase 0: Mock AI conversation with smart categorized replies
    const msg = data.message.toLowerCase();

    let reply: string;
    let suggestions: string[];
    let updatedFragment: Record<string, unknown> | undefined;

    if (msg.includes('登入') || msg.includes('login') || msg.includes('認證')) {
      reply = '了解，您需要使用者認證功能。建議包含以下範圍：\n'
        + '1. Email/密碼註冊與登入\n'
        + '2. OAuth 社交登入（Google、GitHub）\n'
        + '3. 忘記密碼 / 重設密碼流程\n'
        + '4. JWT Token 管理\n\n'
        + '請問是否需要 Two-Factor Authentication (2FA)？';
      suggestions = ['需要 2FA', '不需要 2FA，先做基本登入', '還需要角色權限管理'];
      updatedFragment = {
        user_stories: [{
          id: 'US-AUTH-001',
          title: '使用者認證',
          description: 'As a visitor, I want to register and log in',
          acceptance_criteria: ['支援 Email/密碼註冊', '支援 OAuth 社交登入'],
          estimated_hours: 16,
        }],
      };
    } else if (msg.includes('付款') || msg.includes('payment') || msg.includes('金流')) {
      reply = '付款功能是核心模組。建議的整合方案：\n'
        + '1. Stripe 信用卡付款\n'
        + '2. 里程碑託管（Escrow）機制\n'
        + '3. 自動拆帳與轉帳\n\n'
        + '您的目標市場是台灣還是國際？這會影響金流選擇。';
      suggestions = ['台灣為主，需要藍新/綠界', '國際市場，用 Stripe', '兩者都要'];
    } else if (msg.includes('預算') || msg.includes('budget') || msg.includes('多少錢')) {
      reply = '根據目前的需求描述，初步估算：\n'
        + '- 基礎功能：40-60 工時 (約 NT$60,000-90,000)\n'
        + '- 含 AI 功能：80-120 工時 (約 NT$120,000-180,000)\n\n'
        + '建議先確定核心功能範圍，我再給您更精確的估算。';
      suggestions = ['先做核心功能就好', '我想要完整版', '有哪些可以省的'];
    } else {
      reply = `收到您的需求描述：「${data.message.slice(0, 100)}」\n\n`
        + '為了生成精確的規格書，我需要確認幾個問題：\n'
        + '1. 目標用戶是誰？（B2B / B2C / 內部系統）\n'
        + '2. 預期的 MVP 上線時間？\n'
        + '3. 有沒有參考的產品或網站？';
      suggestions = ['這是 B2C 產品', '這是 B2B 平台', '這是內部系統'];
    }

    return { reply, suggestions, updated_spec_fragment: updatedFragment };
  },

  /**
   * AI 報價估算
   *
   * 前置: 有 spec_id 或 description
   * 後置: 返回工時與預算估算
   *
   * 對應 BDD: epic_spec.feature US-SPEC-002
   * Phase 0: Mock calculation from user_stories
   * Phase 1: Forward to FastAPI AI Worker
   */
  async estimate(
    userId: string,
    data: { spec_id?: string; description?: string; complexity?: 'low' | 'medium' | 'high' }
  ): Promise<{
    hours_min: number;
    hours_max: number;
    budget_min: number;
    budget_max: number;
    currency: string;
    confidence: number;
    breakdown: Array<{ category: string; hours: number; description: string }>;
  }> {
    if (!data.spec_id && !data.description) {
      throw new MissingParameterError('spec_id or description is required');
    }

    let totalHours = 0;
    const breakdown: Array<{ category: string; hours: number; description: string }> = [];

    if (data.spec_id) {
      // 從已有規格書計算
      const spec = specs.get(data.spec_id);
      if (!spec) throw new NotFoundError('Specification');

      for (const story of spec.spec_json.user_stories) {
        breakdown.push({
          category: story.title,
          hours: story.estimated_hours,
          description: story.description,
        });
        totalHours += story.estimated_hours;
      }

      // 加入 overhead: 測試 (20%), PM (10%), Buffer (15%)
      breakdown.push({ category: '測試與 QA', hours: Math.round(totalHours * 0.2), description: '單元測試、整合測試、E2E 測試' });
      breakdown.push({ category: '專案管理', hours: Math.round(totalHours * 0.1), description: '需求確認、進度追蹤、溝通協調' });
      breakdown.push({ category: '風險緩衝', hours: Math.round(totalHours * 0.15), description: '需求變更、技術障礙、未預期問題' });
      totalHours = breakdown.reduce((sum, b) => sum + b.hours, 0);
    } else {
      // 從描述文字估算 (Phase 0: 簡單字數估算)
      const descLen = (data.description || '').length;
      const baseHours = Math.max(20, Math.round(descLen / 10));

      breakdown.push({ category: '功能開發', hours: baseHours, description: '根據需求描述估算' });
      breakdown.push({ category: '前端 UI', hours: Math.round(baseHours * 0.6), description: '頁面設計與實作' });
      breakdown.push({ category: '後端 API', hours: Math.round(baseHours * 0.4), description: 'API 開發與資料庫' });
      breakdown.push({ category: '測試與 QA', hours: Math.round(baseHours * 0.2), description: '測試覆蓋' });
      totalHours = breakdown.reduce((sum, b) => sum + b.hours, 0);
    }

    // 複雜度乘數
    const multiplier = data.complexity === 'high' ? 1.5 : data.complexity === 'low' ? 0.7 : 1.0;
    const adjustedHours = Math.round(totalHours * multiplier);

    // 費率: TWD $800-1500/hr, USD $30-50/hr
    const rateMin = 30;
    const rateMax = 50;

    return {
      hours_min: Math.round(adjustedHours * 0.85),
      hours_max: Math.round(adjustedHours * 1.15),
      budget_min: Math.round(adjustedHours * 0.85 * rateMin),
      budget_max: Math.round(adjustedHours * 1.15 * rateMax),
      currency: 'USD',
      confidence: data.spec_id ? 0.8 : 0.5,
      breakdown,
    };
  },

  // Test helpers
  _seedProject(proj: ProjectStub) { projectStore.set(proj.id, proj); },
  _clear() { specs.clear(); projectStore.clear(); },
};
