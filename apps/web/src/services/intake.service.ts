// ============================================================
// TrustCase - IntakeService (Project Intake Agent)
// 對應: TrustCase_PRD.md §史詩 2 - AI 規格化
// 對應 BDD: epic_spec.feature (US-SPEC-001)
//
// 職責:
//   1. analyze()  — 將業主一句話拆解為結構化專案規格
//   2. apply()    — 將拆解結果一鍵建案 (Project + Spec + Milestones)
//
// Phase 0: 基於關鍵字的 Mock AI 推理
// Phase 1: Forward to Claude/OpenAI API
// ============================================================

import { randomUUID, createHash } from 'crypto';
import {
  MissingParameterError,
  ValidationError,
  ApiError,
} from '../lib/errors';
import { AuditService } from './audit.service';

// ── Output Types ────────────────────────────────────────────

export interface IntakeUserStory {
  title: string;
  story: string;
  acceptance_criteria: string[];
}

export interface IntakeMilestone {
  title: string;
  description: string;
  percentage: number;
}

export interface IntakeResult {
  /** 請求追蹤 ID */
  intake_id: string;

  /** 專案基本資訊 */
  project_name: string;
  project_type: 'web' | 'mobile' | 'desktop' | 'api' | 'ai' | 'iot' | 'other';
  description: string;
  difficulty: '入門' | '初級' | '中等' | '中高等' | '高級' | '專家級';
  estimated_timeline: string;

  /** 技能 & 預算 */
  required_skills: string[];
  budget_range: { min: number; max: number; currency: string };

  /** 結構化需求 */
  user_stories: IntakeUserStory[];
  suggested_milestones: IntakeMilestone[];
  risk_factors: string[];

  /** 中繼資料 */
  content_hash: string;
  generated_at: string;
  model: string;
}

export interface IntakeApplyResult {
  project_id: string;
  spec_id: string;
  milestone_ids: string[];
  message: string;
}

// ── Service-to-Service Dependencies (injection) ─────────────

type ProjectCreator = (
  userId: string,
  data: { title: string; description: string; budget_min: number; budget_max: number; currency: string }
) => Promise<{ id: string }>;

type SpecGenerator = (
  projectId: string,
  userId: string,
  data: { description: string; budget_range: { min: number; max: number } }
) => Promise<{ id: string }>;

type MilestoneCreator = (
  projectId: string,
  userId: string,
  data: { title: string; description: string; amount: number; checklist: string[] }
) => Promise<{ id: string }>;

let _createProject: ProjectCreator | null = null;
let _generateSpec: SpecGenerator | null = null;
let _createMilestone: MilestoneCreator | null = null;

// ── Keyword → Template Mapping (Phase 0 Mock) ──────────────

interface ProjectTemplate {
  project_name: string;
  project_type: IntakeResult['project_type'];
  modules: Array<{ name: string; features: string[] }>;
  skills: string[];
  difficulty: IntakeResult['difficulty'];
  timeline: string;
  budget: { min: number; max: number };
  risks: string[];
}

const TEMPLATES: Record<string, ProjectTemplate> = {
  ecommerce: {
    project_name: '全方位電商平台',
    project_type: 'web',
    modules: [
      { name: '用戶系統', features: ['註冊登入（含第三方登入）', '會員等級管理', '收貨地址管理', '個人資料設定'] },
      { name: '商品系統', features: ['分類與檢索', '多規格商品管理 (SKU)', '商品評論系統', '商品收藏與比較'] },
      { name: '購物流程', features: ['購物車管理', '促銷折扣碼', '結帳流程', '訂單追蹤'] },
      { name: '金物流整合', features: ['信用卡付款 (Stripe)', '超商取貨付款', '物流狀態追蹤', '退款處理'] },
      { name: '管理後台', features: ['訂單處理與管理', '庫存預警系統', '銷售數據報表', '促銷活動管理'] },
    ],
    skills: ['UI/UX Design', 'Next.js', 'Node.js', 'PostgreSQL', 'Redis', 'Stripe API', 'AWS S3', 'Docker'],
    difficulty: '中高等',
    timeline: '3-4 個月',
    budget: { min: 15000, max: 35000 },
    risks: ['金流整合的安全性與 PCI 合規', '商品 SKU 組合的複雜度', '高併發促銷活動的效能瓶頸', '物流 API 對接的穩定性'],
  },
  delivery: {
    project_name: '即時外送平台',
    project_type: 'mobile',
    modules: [
      { name: '消費者端', features: ['餐廳瀏覽與搜尋', '即時菜單與訂購', '訂單即時追蹤', '評價系統'] },
      { name: '商家端', features: ['菜單管理', '訂單接收與處理', '營業時間管理', '銷售報表'] },
      { name: '外送員端', features: ['接單與導航', '配送狀態回報', '收入明細', '即時通訊'] },
      { name: '平台後台', features: ['區域管理', '抽成設定', '爭議處理', '數據分析儀表板'] },
    ],
    skills: ['React Native', 'Node.js', 'PostgreSQL', 'Redis', 'Socket.io', 'Google Maps API', 'Firebase', 'AWS'],
    difficulty: '高級',
    timeline: '5-7 個月',
    budget: { min: 30000, max: 60000 },
    risks: ['三端同步的即時性要求', '地圖導航與 GPS 精確度', '高峰期的系統承載能力', '外送員調度演算法的複雜度'],
  },
  saas: {
    project_name: 'SaaS 專案管理工具',
    project_type: 'web',
    modules: [
      { name: '工作空間', features: ['團隊建立與邀請', '角色與權限管理', '通知中心', '活動日誌'] },
      { name: '專案管理', features: ['看板 (Kanban) 視圖', '甘特圖時間軸', '任務指派與排程', '標籤與篩選'] },
      { name: '協作功能', features: ['即時留言與討論', '檔案共享', '@提及通知', '版本歷史'] },
      { name: '訂閱計費', features: ['多層級方案', 'Stripe 訂閱管理', '用量計費', '發票管理'] },
    ],
    skills: ['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'Redis', 'WebSocket', 'Stripe Billing', 'Docker'],
    difficulty: '中高等',
    timeline: '4-5 個月',
    budget: { min: 20000, max: 40000 },
    risks: ['多租戶資料隔離的複雜度', '即時協作的技術難度', 'SaaS 定價策略的市場驗證', '使用者留存與 onboarding 體驗'],
  },
  chatbot: {
    project_name: 'AI 智能客服系統',
    project_type: 'ai',
    modules: [
      { name: 'AI 對話引擎', features: ['自然語言理解 (NLU)', '意圖辨識', '上下文管理', '多輪對話'] },
      { name: '知識庫管理', features: ['文件上傳與解析', '向量檢索 (RAG)', '知識庫版本控制', '自動更新排程'] },
      { name: '多渠道整合', features: ['網站嵌入 Widget', 'LINE Official', 'Facebook Messenger', 'API 接入'] },
      { name: '管理後台', features: ['對話記錄與分析', '意圖訓練介面', '回應品質評分', '人工接管轉派'] },
    ],
    skills: ['Python', 'FastAPI', 'LangChain', 'OpenAI API', 'pgvector', 'React', 'WebSocket', 'Docker'],
    difficulty: '高級',
    timeline: '3-5 個月',
    budget: { min: 20000, max: 45000 },
    risks: ['AI 回答幻覺 (Hallucination) 的控制', 'RAG 檢索精確度調校', 'API 呼叫成本的不可預測性', '敏感資料的隱私處理'],
  },
  course: {
    project_name: '線上學習平台',
    project_type: 'web',
    modules: [
      { name: '課程系統', features: ['影片上傳與串流', '章節與進度管理', '隨堂測驗', '完課證書'] },
      { name: '學員系統', features: ['學習儀表板', '筆記功能', '討論區', '學習歷程'] },
      { name: '講師系統', features: ['課程建立工具', '學員數據分析', '收入報表', '公告管理'] },
      { name: '營運後台', features: ['課程審核', '退款處理', '促銷管理', '平台抽成設定'] },
    ],
    skills: ['Next.js', 'Node.js', 'PostgreSQL', 'AWS S3', 'CloudFront CDN', 'Stripe', 'FFmpeg', 'Redis'],
    difficulty: '中高等',
    timeline: '4-5 個月',
    budget: { min: 18000, max: 38000 },
    risks: ['影片串流的頻寬成本控制', '大檔案上傳的穩定性', '影片版權保護 (DRM)', '跨時區的排程管理'],
  },
  booking: {
    project_name: '線上預約管理系統',
    project_type: 'web',
    modules: [
      { name: '預約系統', features: ['服務時段設定', '線上預約', '自動提醒 (Email/SMS)', '候補排隊'] },
      { name: '客戶管理', features: ['客戶資料庫', '預約歷史', '備註與標籤', '黑名單管理'] },
      { name: '員工排班', features: ['班表管理', '休假設定', '服務指派', '工時統計'] },
      { name: '管理後台', features: ['營收報表', '熱門時段分析', '客戶回訪率', '多分店管理'] },
    ],
    skills: ['Next.js', 'Node.js', 'PostgreSQL', 'Twilio', 'Google Calendar API', 'Tailwind CSS', 'Vercel'],
    difficulty: '中等',
    timeline: '2-3 個月',
    budget: { min: 8000, max: 18000 },
    risks: ['時區與日曆同步的複雜度', 'SMS/Email 通知的可靠性', '多分店排班衝突處理', '尖峰時段的預約衝突'],
  },
};

// ── Keyword Detection ───────────────────────────────────────

function detectTemplate(input: string): ProjectTemplate | null {
  const lower = input.toLowerCase();
  const kw = (words: string[]) => words.some((w) => lower.includes(w));

  if (kw(['電商', '購物', 'ecommerce', 'shop', '網路商店', '商城', '網購'])) return TEMPLATES.ecommerce;
  if (kw(['外送', 'uber eats', 'food', 'delivery', '美食', 'foodpanda'])) return TEMPLATES.delivery;
  if (kw(['saas', '管理工具', 'project management', '看板', 'kanban', 'jira', 'asana'])) return TEMPLATES.saas;
  if (kw(['chatbot', '聊天機器人', '客服', 'ai 客服', '智能客服', 'rag'])) return TEMPLATES.chatbot;
  if (kw(['課程', 'udemy', '學習', 'course', '線上教學', '教育', 'lms'])) return TEMPLATES.course;
  if (kw(['預約', '掛號', 'booking', '排班', '診所', '美容', '美髮'])) return TEMPLATES.booking;

  return null;
}

// ── Core Service ────────────────────────────────────────────

function genId(prefix: string): string {
  return `${prefix}_${randomUUID().replace(/-/g, '').slice(0, 16)}`;
}

// In-memory store for apply flow
const intakeResults = new Map<string, IntakeResult>();

export const IntakeService = {

  /**
   * 拆解業主需求為結構化專案規格
   *
   * 前置:
   *   1. input 非空（至少 2 字元）
   *
   * 後置:
   *   1. 返回完整 IntakeResult，含 user_stories, milestones, budget
   *   2. content_hash 計算完成
   *   3. 審計: project_intake_analyzed
   *
   * Phase 0: 關鍵字 → 模板匹配 → 結構化輸出
   * Phase 1: Forward input to Claude/OpenAI → parse JSON response
   */
  async analyze(
    userId: string,
    data: { input: string; preferred_budget?: { min: number; max: number } }
  ): Promise<IntakeResult> {
    if (!data.input || data.input.trim().length < 2) {
      throw new MissingParameterError('input');
    }

    const input = data.input.trim();

    // ── Phase 0: Template matching ──────────────────────
    const template = detectTemplate(input);

    let result: IntakeResult;

    if (template) {
      // 已知類型：使用模板生成豐富輸出
      const description = buildDescription(template, input);
      const userStories = buildUserStories(template);
      const milestones = buildMilestones(template);
      const budget = data.preferred_budget || template.budget;

      result = {
        intake_id: genId('intk'),
        project_name: template.project_name,
        project_type: template.project_type,
        description,
        difficulty: template.difficulty,
        estimated_timeline: template.timeline,
        required_skills: template.skills,
        budget_range: { min: budget.min, max: budget.max, currency: 'USD' },
        user_stories: userStories,
        suggested_milestones: milestones,
        risk_factors: template.risks,
        content_hash: '',
        generated_at: new Date().toISOString(),
        model: 'trustcase-intake-v0-template',
      };
    } else {
      // 未知類型：生成通用輸出
      result = buildGenericResult(input, data.preferred_budget);
    }

    // 計算 content hash
    const hashPayload = JSON.stringify({
      project_name: result.project_name,
      description: result.description,
      user_stories: result.user_stories,
      suggested_milestones: result.suggested_milestones,
    });
    result.content_hash = `sha256:${createHash('sha256').update(hashPayload).digest('hex')}`;

    // 存入記憶體供 apply() 使用
    intakeResults.set(result.intake_id, result);

    // 審計
    await AuditService.logAction('intake', userId, 'project_intake_analyzed', {
      intake_id: result.intake_id,
      input_length: input.length,
      project_type: result.project_type,
      difficulty: result.difficulty,
      content_hash: result.content_hash,
      model: result.model,
    });

    return result;
  },

  /**
   * 將拆解結果一鍵建案
   *
   * 前置:
   *   1. intake_id 存在
   *   2. Service resolvers 已設定
   *
   * 後置:
   *   1. 建立 Project (draft)
   *   2. 建立 Spec (draft)
   *   3. 建立所有 Milestones (pending)
   *   4. 審計: project_intake_applied
   *
   * 呼叫鏈:
   *   IntakeResult → ProjectService.create()
   *                → SpecService.generate()
   *                → MilestoneService.create() × N
   */
  async apply(
    intakeId: string,
    userId: string
  ): Promise<IntakeApplyResult> {
    const intake = intakeResults.get(intakeId);
    if (!intake) {
      throw new ValidationError(`Intake result '${intakeId}' not found or expired`, 'intake_id');
    }

    if (!_createProject || !_generateSpec || !_createMilestone) {
      throw new ApiError({
        type: 'internal_error',
        code: 'internal_error',
        message: 'Service resolvers not configured. Call IntakeService.setResolvers() first.',
        statusCode: 500,
      });
    }

    // 1. 建立專案
    const project = await _createProject(userId, {
      title: intake.project_name,
      description: intake.description,
      budget_min: intake.budget_range.min,
      budget_max: intake.budget_range.max,
      currency: intake.budget_range.currency,
    });

    // 2. 生成規格書
    const spec = await _generateSpec(project.id, userId, {
      description: intake.description,
      budget_range: { min: intake.budget_range.min, max: intake.budget_range.max },
    });

    // 3. 建立里程碑
    const totalBudget = (intake.budget_range.min + intake.budget_range.max) / 2;
    const milestoneIds: string[] = [];

    for (const ms of intake.suggested_milestones) {
      const amount = Math.round(totalBudget * (ms.percentage / 100));
      const checklist = intake.user_stories
        .slice(0, 3)
        .map((s) => s.acceptance_criteria[0] || s.title);

      const created = await _createMilestone(project.id, userId, {
        title: ms.title,
        description: ms.description,
        amount,
        checklist,
      });
      milestoneIds.push(created.id);
    }

    // 審計
    await AuditService.logAction(project.id, userId, 'project_intake_applied', {
      intake_id: intakeId,
      project_id: project.id,
      spec_id: spec.id,
      milestone_count: milestoneIds.length,
      content_hash: intake.content_hash,
    });

    return {
      project_id: project.id,
      spec_id: spec.id,
      milestone_ids: milestoneIds,
      message: `專案「${intake.project_name}」已建立，含 ${milestoneIds.length} 個里程碑`,
    };
  },

  /**
   * 依 ID 查詢拆解結果 (供前端 polling 或 apply 前預覽)
   */
  async getById(intakeId: string): Promise<IntakeResult | null> {
    return intakeResults.get(intakeId) || null;
  },

  /**
   * 注入 Service 依賴 (避免循環引用)
   */
  setResolvers(resolvers: {
    createProject: ProjectCreator;
    generateSpec: SpecGenerator;
    createMilestone: MilestoneCreator;
  }) {
    _createProject = resolvers.createProject;
    _generateSpec = resolvers.generateSpec;
    _createMilestone = resolvers.createMilestone;
  },

  // Test helpers
  _clear() { intakeResults.clear(); },
  _getAll() { return [...intakeResults.values()]; },
};

// ── Private: Template → Structured Output Builders ──────────

function buildDescription(template: ProjectTemplate, rawInput: string): string {
  const moduleDesc = template.modules
    .map((m) => `【${m.name}】${m.features.join('、')}`)
    .join('。\n');

  return (
    `此專案旨在打造「${template.project_name}」，` +
    `源自業主需求：「${rawInput}」。\n\n` +
    `主要功能模組涵蓋：\n${moduleDesc}。\n\n` +
    `技術建議採用 ${template.skills.slice(0, 4).join('、')} 等技術棧，` +
    `預估開發時程約 ${template.timeline}，` +
    `難度評級為「${template.difficulty}」。`
  );
}

function buildUserStories(template: ProjectTemplate): IntakeUserStory[] {
  return template.modules.slice(0, 6).map((mod, idx) => ({
    title: mod.name,
    story: `身為使用者，我想要${mod.features[0]}，以便能順利使用${mod.name}功能`,
    acceptance_criteria: mod.features.map((f) => `系統應支援「${f}」功能且運作正常`),
  }));
}

function buildMilestones(template: ProjectTemplate): IntakeMilestone[] {
  const count = template.modules.length;

  if (count <= 3) {
    return [
      { title: '第一階段：核心功能', description: `完成 ${template.modules[0]?.name || '基礎'} 模組`, percentage: 40 },
      { title: '第二階段：進階功能', description: `完成剩餘功能模組與串接`, percentage: 35 },
      { title: '第三階段：上線準備', description: '測試、優化、部署上線', percentage: 25 },
    ];
  }

  // 多模組：前 40%、中 35%、後 25%
  const half = Math.ceil(count / 2);
  return [
    {
      title: '第一階段：基礎建設與核心模組',
      description: `完成 ${template.modules.slice(0, half).map((m) => m.name).join('、')}`,
      percentage: 40,
    },
    {
      title: '第二階段：進階功能與整合',
      description: `完成 ${template.modules.slice(half).map((m) => m.name).join('、')}`,
      percentage: 35,
    },
    {
      title: '第三階段：測試、優化與上線',
      description: '端對端測試、效能優化、CI/CD 部署、文件交付',
      percentage: 25,
    },
  ];
}

function buildGenericResult(
  input: string,
  preferredBudget?: { min: number; max: number }
): IntakeResult {
  const budget = preferredBudget || { min: 5000, max: 15000 };

  return {
    intake_id: genId('intk'),
    project_name: `自訂專案 — ${input.slice(0, 20)}`,
    project_type: 'other',
    description:
      `此專案基於業主需求：「${input}」。\n\n` +
      `由於需求描述較為概略，建議透過 AI 對話 (POST /specs/chat) 進一步釐清：\n` +
      `1. 目標用戶是誰？（B2B / B2C / 內部系統）\n` +
      `2. 預期的核心功能有哪些？\n` +
      `3. 是否有參考的產品或網站？\n` +
      `4. 預期上線時間與預算範圍？`,
    difficulty: '中等',
    estimated_timeline: '2-4 個月',
    required_skills: ['TypeScript', 'React', 'Node.js', 'PostgreSQL', 'Docker'],
    budget_range: { min: budget.min, max: budget.max, currency: 'USD' },
    user_stories: [
      {
        title: '使用者認證',
        story: '身為使用者，我想要註冊與登入，以便開始使用系統',
        acceptance_criteria: ['支援 Email/密碼註冊', '支援第三方登入', '具備忘記密碼流程'],
      },
      {
        title: '核心功能',
        story: `身為使用者，我想要使用核心功能，以便達成「${input.slice(0, 30)}」的目標`,
        acceptance_criteria: ['核心流程可正常運作', '具備基本的錯誤處理', '支援行動裝置瀏覽'],
      },
      {
        title: '管理後台',
        story: '身為管理員，我想要管理後台，以便監控與維運系統',
        acceptance_criteria: ['具備數據儀表板', '支援 CRUD 操作', '具備操作日誌'],
      },
    ],
    suggested_milestones: [
      { title: '第一階段：需求確認與基礎建設', description: '架構設計、環境建置、核心 API', percentage: 35 },
      { title: '第二階段：功能開發', description: '前後端功能實作與串接', percentage: 40 },
      { title: '第三階段：測試與上線', description: '測試、修正、部署', percentage: 25 },
    ],
    risk_factors: ['需求尚未完全明確，可能導致範圍蔓延', '技術選型需進一步確認'],
    content_hash: '',
    generated_at: new Date().toISOString(),
    model: 'trustcase-intake-v0-generic',
  };
}
