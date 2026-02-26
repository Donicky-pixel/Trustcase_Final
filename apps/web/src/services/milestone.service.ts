// ============================================================
// TrustCase - MilestoneService
// 對應: TrustCase_Module_Specification.md §模組 1
// 對應 BDD: epic_transaction.feature
//
// Phase 0: In-memory store
// Phase 1: Prisma + Supabase PostgreSQL
//
// 契約式設計 (DbC):
//   每個方法都有明確的 前置/後置條件 + 不變性
// ============================================================

import { randomUUID, createHash } from 'crypto';
import {
  NotFoundError,
  ForbiddenError,
  StateConflictError,
  BusinessRuleError,
  ValidationError,
  MissingParameterError,
} from '../lib/errors';
import { AuditService } from './audit.service';
import {
  transition,
  computeStatusLight,
  availableActions,
} from '../features/milestone/milestone-state-machine';
import type {
  Milestone,
  MilestoneStatus,
  ChecklistItem,
  DeliveryInfo,
} from '../lib/types';

// ── Phase 0: In-Memory Stores ───────────────────────────────

interface ProjectRecord {
  id: string;
  client_id: string;
  freelancer_id: string | null;
  status: string;
  contract_status: string; // 'draft' | 'pending' | 'active'
  freelancer_stripe_account_id: string | null;
}

const projects = new Map<string, ProjectRecord>();
const milestones = new Map<string, Milestone>();

function genId(prefix: string): string {
  return `${prefix}_${randomUUID().replace(/-/g, '').slice(0, 16)}`;
}

function now(): string {
  return new Date().toISOString();
}

// ── Helper: 取得 milestone + 權限驗證 ──────────────────────

function getMilestoneOrThrow(milestoneId: string): Milestone {
  const ms = milestones.get(milestoneId);
  if (!ms) throw new NotFoundError('Milestone');
  return ms;
}

function getProjectOrThrow(projectId: string): ProjectRecord {
  const proj = projects.get(projectId);
  if (!proj) throw new NotFoundError('Project');
  return proj;
}

function assertClient(project: ProjectRecord, userId: string): void {
  if (project.client_id !== userId) {
    throw new ForbiddenError('Only the project client can perform this action');
  }
}

function assertFreelancer(project: ProjectRecord, userId: string): void {
  if (project.freelancer_id !== userId) {
    throw new ForbiddenError('Only the assigned freelancer can perform this action');
  }
}

function assertParticipant(project: ProjectRecord, userId: string): void {
  if (project.client_id !== userId && project.freelancer_id !== userId) {
    throw new ForbiddenError('Only project participants can perform this action');
  }
}

// ============================================================
// MilestoneService
// ============================================================

export const MilestoneService = {

  // ──────────────────────────────────────────────────────────
  // CRUD
  // ──────────────────────────────────────────────────────────

  /**
   * 建立里程碑
   * 前置: projectId 存在, userId 是參與者
   * 後置: milestone created with status='pending'
   */
  async create(
    projectId: string,
    userId: string,
    data: { title: string; description: string; amount: number; due_date?: string; sequence?: number; checklist?: string[] }
  ): Promise<Milestone> {
    if (!data.title) throw new MissingParameterError('title');
    if (!data.description) throw new MissingParameterError('description');
    if (data.amount == null || data.amount <= 0) throw new ValidationError('Amount must be positive', 'amount');

    const project = getProjectOrThrow(projectId);
    assertParticipant(project, userId);

    // 計算 sequence
    const existing = [...milestones.values()].filter((m) => m.project_id === projectId);
    const seq = data.sequence ?? existing.length + 1;

    const checklist: ChecklistItem[] = (data.checklist || []).map((item) => ({
      item,
      checked: false,
    }));

    const ms: Milestone = {
      id: genId('mile'),
      project_id: projectId,
      title: data.title,
      description: data.description,
      amount: data.amount,
      currency: 'USD',
      status: 'pending',
      sequence: seq,
      due_date: data.due_date || null,
      checklist,
      delivery: null,
      created_at: now(),
      updated_at: now(),
    };

    milestones.set(ms.id, ms);

    await AuditService.logAction(projectId, userId, 'milestone_created', {
      milestone_id: ms.id,
      title: ms.title,
      amount: ms.amount,
      sequence: ms.sequence,
    });

    return ms;
  },

  /**
   * 取得單一里程碑
   */
  async getById(milestoneId: string, userId: string): Promise<Milestone & { status_light: string; available_actions: string[] }> {
    const ms = getMilestoneOrThrow(milestoneId);
    const project = getProjectOrThrow(ms.project_id);
    assertParticipant(project, userId);

    return {
      ...ms,
      status_light: computeStatusLight(ms.checklist),
      available_actions: availableActions(ms.status),
    };
  },

  /**
   * 列出專案下所有里程碑
   */
  async listByProject(
    projectId: string,
    userId: string,
    opts: { limit?: number; cursor?: string } = {}
  ): Promise<{ data: Milestone[]; has_more: boolean; next_cursor?: string }> {
    const project = getProjectOrThrow(projectId);
    assertParticipant(project, userId);

    let list = [...milestones.values()]
      .filter((m) => m.project_id === projectId)
      .sort((a, b) => a.sequence - b.sequence);

    const limit = opts.limit || 20;
    let startIdx = 0;
    if (opts.cursor) {
      const idx = list.findIndex((m) => m.id === opts.cursor);
      if (idx >= 0) startIdx = idx + 1;
    }

    const page = list.slice(startIdx, startIdx + limit + 1);
    const hasMore = page.length > limit;
    if (hasMore) page.pop();

    return { data: page, has_more: hasMore, next_cursor: hasMore ? page[page.length - 1]?.id : undefined };
  },

  /**
   * 更新里程碑（僅限 pending 狀態）
   *
   * 前置: milestone 存在, userId 是參與者, status === 'pending'
   * 後置: milestone 欄位更新, 審計 milestone_updated
   */
  async update(
    milestoneId: string,
    userId: string,
    data: { title?: string; description?: string; amount?: number; due_date?: string; sequence?: number; checklist?: string[] }
  ): Promise<Milestone> {
    const ms = getMilestoneOrThrow(milestoneId);
    const project = getProjectOrThrow(ms.project_id);
    assertParticipant(project, userId);

    // 只允許 pending 狀態下修改
    if (ms.status !== 'pending') {
      throw new StateConflictError(
        `Cannot update milestone in '${ms.status}' status. Only 'pending' milestones can be updated.`
      );
    }

    if (data.amount !== undefined && data.amount <= 0) {
      throw new ValidationError('Amount must be positive', 'amount');
    }

    // 部分更新
    if (data.title !== undefined) ms.title = data.title;
    if (data.description !== undefined) ms.description = data.description;
    if (data.amount !== undefined) ms.amount = data.amount;
    if (data.due_date !== undefined) ms.due_date = data.due_date;
    if (data.sequence !== undefined) ms.sequence = data.sequence;
    if (data.checklist !== undefined) {
      ms.checklist = data.checklist.map((item) => ({ item, checked: false }));
    }
    ms.updated_at = now();
    milestones.set(ms.id, ms);

    await AuditService.logAction(ms.project_id, userId, 'milestone_updated', {
      milestone_id: ms.id,
      updated_fields: Object.keys(data).filter((k) => (data as any)[k] !== undefined),
    });

    return ms;
  },

  /**
   * 刪除里程碑（僅限 pending 狀態）
   *
   * 前置: milestone 存在, userId 是參與者, status === 'pending'
   * 後置: milestone 從 store 移除, 審計 milestone_deleted
   */
  async delete(
    milestoneId: string,
    userId: string
  ): Promise<void> {
    const ms = getMilestoneOrThrow(milestoneId);
    const project = getProjectOrThrow(ms.project_id);
    assertParticipant(project, userId);

    // 只允許 pending 狀態下刪除（已入金的不可刪除）
    if (ms.status !== 'pending') {
      throw new StateConflictError(
        `Cannot delete milestone in '${ms.status}' status. Only 'pending' milestones can be deleted.`
      );
    }

    milestones.delete(ms.id);

    // 重新排序剩餘 milestones
    const remaining = [...milestones.values()]
      .filter((m) => m.project_id === ms.project_id)
      .sort((a, b) => a.sequence - b.sequence);
    remaining.forEach((m, idx) => {
      m.sequence = idx + 1;
      milestones.set(m.id, m);
    });

    await AuditService.logAction(ms.project_id, userId, 'milestone_deleted', {
      milestone_id: ms.id,
      title: ms.title,
      amount: ms.amount,
    });
  },

  // ──────────────────────────────────────────────────────────
  // 規格 1.1: fundMilestone
  // ──────────────────────────────────────────────────────────

  /**
   * 建立 Stripe Checkout Session 進行入金
   *
   * 前置條件:
   *   1. milestone 存在
   *   2. userId === project.client_id
   *   3. milestone.status === 'pending'
   *   4. project.contract_status === 'active'
   *
   * 後置條件:
   *   1. 返回 checkoutUrl + sessionId
   *   2. 審計: checkout_initiated
   *   3. milestone 狀態維持 pending（webhook 才改 funded）
   */
  async fundMilestone(
    milestoneId: string,
    userId: string
  ): Promise<{ checkout_url: string; session_id: string; expires_at: string }> {
    const ms = getMilestoneOrThrow(milestoneId);
    const project = getProjectOrThrow(ms.project_id);

    // 權限: 只有業主
    assertClient(project, userId);

    // 狀態: 必須 pending
    transition(ms.status, 'FUND'); // 驗證合法性（不實際改狀態）

    // 業務規則: 合約必須 active
    if (project.contract_status !== 'active') {
      throw new BusinessRuleError('contract_not_signed', 'Contract must be signed by both parties before funding');
    }

    // Phase 0: Mock Stripe Checkout
    const sessionId = `cs_${randomUUID().replace(/-/g, '').slice(0, 24)}`;
    const checkoutUrl = `https://checkout.stripe.com/pay/${sessionId}`;
    const expiresAt = new Date(Date.now() + 3600 * 1000).toISOString();

    await AuditService.logAction(ms.project_id, userId, 'checkout_initiated', {
      milestone_id: ms.id,
      amount: ms.amount,
      currency: ms.currency,
      stripe_session_id: sessionId,
    });

    // 狀態維持 pending — webhook 才更新

    return { checkout_url: checkoutUrl, session_id: sessionId, expires_at: expiresAt };
  },

  // ──────────────────────────────────────────────────────────
  // 規格 1.2: submitDelivery
  // ──────────────────────────────────────────────────────────

  /**
   * 接案者提交交付物
   *
   * 前置條件:
   *   1. milestone.status === 'funded' (或 'submitted' 允許重傳)
   *   2. userId === project.freelancer_id
   *   3. file_size < 50MB, type in whitelist
   *
   * 後置條件:
   *   1. 檔案 SHA-256 hash 計算完成
   *   2. milestone.status → 'submitted'
   *   3. delivery info 填入
   *   4. 審計: delivery_submitted
   */
  async submitDelivery(
    milestoneId: string,
    userId: string,
    fileData: {
      file_name: string;
      file_size: number;
      file_type: string;
      file_buffer?: Buffer;
      description: string;
    }
  ): Promise<Milestone> {
    if (!fileData.file_name) throw new MissingParameterError('file_name');
    if (!fileData.description) throw new MissingParameterError('description');

    const ms = getMilestoneOrThrow(milestoneId);
    const project = getProjectOrThrow(ms.project_id);

    // 權限: 只有接案者
    assertFreelancer(project, userId);

    // 狀態: funded → submitted (也允許 submitted 重新提交)
    if (ms.status !== 'funded' && ms.status !== 'submitted') {
      throw new StateConflictError(
        `Cannot submit delivery when milestone is '${ms.status}'. Must be 'funded' or 'submitted'.`
      );
    }

    // 檔案驗證
    const MAX_SIZE = 50 * 1024 * 1024;
    if (fileData.file_size > MAX_SIZE) {
      throw new ValidationError(`File too large: ${fileData.file_size} bytes. Max: ${MAX_SIZE}`, 'file_size');
    }

    const ALLOWED_TYPES = ['application/zip', 'application/pdf', 'image/png', 'image/jpeg', 'video/mp4', 'text/plain'];
    if (!ALLOWED_TYPES.includes(fileData.file_type)) {
      throw new ValidationError(`Unsupported file type: ${fileData.file_type}`, 'file_type');
    }

    // 計算 SHA-256
    const buffer = fileData.file_buffer || Buffer.from(fileData.file_name + fileData.file_size + Date.now());
    const contentHash = `sha256:${createHash('sha256').update(buffer).digest('hex')}`;

    // Phase 0: Mock S3 URL
    const fileUrl = `https://storage.trustcase.io/projects/${ms.project_id}/${ms.id}/${fileData.file_name}`;

    const delivery: DeliveryInfo = {
      file_url: fileUrl,
      file_name: fileData.file_name,
      file_size: fileData.file_size,
      content_hash: contentHash,
      description: fileData.description,
      submitted_at: now(),
    };

    // 狀態轉換
    ms.status = transition(ms.status === 'submitted' ? 'funded' : ms.status, 'SUBMIT');
    ms.delivery = delivery;
    ms.updated_at = now();
    milestones.set(ms.id, ms);

    await AuditService.logAction(ms.project_id, userId, 'delivery_submitted', {
      milestone_id: ms.id,
      file_name: delivery.file_name,
      file_size: delivery.file_size,
      content_hash: delivery.content_hash,
    });

    return ms;
  },

  // ──────────────────────────────────────────────────────────
  // PATCH checklist
  // ──────────────────────────────────────────────────────────

  /**
   * 業主更新驗收 checklist
   *
   * 前置: milestone.status === 'submitted', userId === client
   * 後置: checklist[item_index].checked = value, 自動計算 status_light
   */
  async updateChecklist(
    milestoneId: string,
    userId: string,
    data: { item_index: number; checked: boolean }
  ): Promise<{ checklist: ChecklistItem[]; is_approved: boolean; status_light: 'green' | 'red' }> {
    const ms = getMilestoneOrThrow(milestoneId);
    const project = getProjectOrThrow(ms.project_id);
    assertClient(project, userId);

    if (ms.status !== 'submitted') {
      throw new StateConflictError(`Cannot update checklist when milestone is '${ms.status}'. Must be 'submitted'.`);
    }

    if (data.item_index < 0 || data.item_index >= ms.checklist.length) {
      throw new ValidationError(`item_index ${data.item_index} out of range [0, ${ms.checklist.length - 1}]`, 'item_index');
    }

    ms.checklist[data.item_index].checked = data.checked;
    ms.updated_at = now();
    milestones.set(ms.id, ms);

    const statusLight = computeStatusLight(ms.checklist);
    const isApproved = statusLight === 'green';

    await AuditService.logAction(ms.project_id, userId, 'checklist_updated', {
      milestone_id: ms.id,
      item_index: data.item_index,
      checked: data.checked,
      status_light: statusLight,
    });

    return { checklist: ms.checklist, is_approved: isApproved, status_light: statusLight };
  },

  // ──────────────────────────────────────────────────────────
  // 規格 1.3: approveMilestone (綠燈釋款)
  // ──────────────────────────────────────────────────────────

  /**
   * 業主驗收通過並釋放款項
   *
   * 前置條件:
   *   1. milestone.status === 'submitted'
   *   2. userId === project.client_id
   *   3. checklist 全部 checked (status_light === 'green')
   *   4. 接案者已設定 Stripe Connect
   *
   * 後置條件:
   *   1. milestone.status → 'approved'
   *   2. Stripe Transfer 建立
   *   3. 審計: milestone_approved + payment_released
   */
  async approveMilestone(
    milestoneId: string,
    userId: string
  ): Promise<{ milestone: Milestone; transfer: { stripe_transfer_id: string; amount: number; currency: string; initiated_at: string } }> {
    const ms = getMilestoneOrThrow(milestoneId);
    const project = getProjectOrThrow(ms.project_id);

    assertClient(project, userId);

    // 狀態機驗證
    transition(ms.status, 'APPROVE');

    // 紅綠燈: 必須全綠
    const statusLight = computeStatusLight(ms.checklist);
    if (statusLight !== 'green') {
      throw new BusinessRuleError(
        'business_rule_violation',
        'All checklist items must be checked (green light) before approval'
      );
    }

    // 業務規則: 接案者 Stripe 帳戶
    if (!project.freelancer_stripe_account_id) {
      throw new BusinessRuleError(
        'freelancer_stripe_not_setup',
        'Freelancer has not set up their Stripe Connect account'
      );
    }

    // Phase 0: Mock Stripe Transfer
    const transferId = `tr_${randomUUID().replace(/-/g, '').slice(0, 24)}`;
    const initiatedAt = now();

    // 狀態轉換
    ms.status = 'approved';
    ms.updated_at = now();
    milestones.set(ms.id, ms);

    await AuditService.logAction(ms.project_id, userId, 'milestone_approved', {
      milestone_id: ms.id,
      amount: ms.amount,
    });

    await AuditService.logAction(ms.project_id, userId, 'payment_released', {
      milestone_id: ms.id,
      stripe_transfer_id: transferId,
      amount: ms.amount,
      currency: ms.currency,
    });

    return {
      milestone: ms,
      transfer: {
        stripe_transfer_id: transferId,
        amount: ms.amount,
        currency: ms.currency,
        initiated_at: initiatedAt,
      },
    };
  },

  // ──────────────────────────────────────────────────────────
  // 規格 1.4: requestRevision
  // ──────────────────────────────────────────────────────────

  /**
   * 業主要求修改
   *
   * 前置: status === 'submitted', userId === client
   * 後置: status → 'funded', 審計 milestone_revision_requested
   */
  async requestRevision(
    milestoneId: string,
    userId: string,
    data: { reason: string }
  ): Promise<Milestone> {
    if (!data.reason) throw new MissingParameterError('reason');

    const ms = getMilestoneOrThrow(milestoneId);
    const project = getProjectOrThrow(ms.project_id);
    assertClient(project, userId);

    ms.status = transition(ms.status, 'REQUEST_REVISION');
    // Reset checklist
    ms.checklist.forEach((item) => { item.checked = false; });
    ms.updated_at = now();
    milestones.set(ms.id, ms);

    await AuditService.logAction(ms.project_id, userId, 'milestone_revision_requested', {
      milestone_id: ms.id,
      reason: data.reason,
    });

    return ms;
  },

  // ──────────────────────────────────────────────────────────
  // 規格 1.5: raiseDispute
  // ──────────────────────────────────────────────────────────

  /**
   * 發起爭議
   *
   * 前置: status === 'submitted' 或 'funded', userId 是參與者
   * 後置: status → 'dispute', 審計 dispute_raised
   */
  async raiseDispute(
    milestoneId: string,
    userId: string,
    data: { type: string; description: string; evidence_urls?: string[] }
  ): Promise<Milestone> {
    if (!data.type) throw new MissingParameterError('type');
    if (!data.description) throw new MissingParameterError('description');

    const ms = getMilestoneOrThrow(milestoneId);
    const project = getProjectOrThrow(ms.project_id);
    assertParticipant(project, userId);

    // 允許從 submitted 或 funded 進入 dispute
    if (ms.status === 'funded') {
      // 手動處理: funded 不在標準 RAISE_DISPUTE 轉換裡
      // 按 BDD spec: "里程碑狀態為 submitted 或 funded" 可發起爭議
      ms.status = 'dispute';
    } else {
      ms.status = transition(ms.status, 'RAISE_DISPUTE');
    }
    ms.updated_at = now();
    milestones.set(ms.id, ms);

    await AuditService.logAction(ms.project_id, userId, 'dispute_raised', {
      milestone_id: ms.id,
      dispute_type: data.type,
      description: data.description,
      evidence_urls: data.evidence_urls || [],
    });

    return ms;
  },

  // ──────────────────────────────────────────────────────────
  // Webhook callback: 更新狀態 (by Stripe event)
  // ──────────────────────────────────────────────────────────

  /**
   * Webhook 回呼: 標記為已入金
   * (由 Stripe webhook handler 呼叫)
   */
  async markFunded(milestoneId: string, stripePaymentIntentId: string): Promise<Milestone> {
    const ms = getMilestoneOrThrow(milestoneId);
    ms.status = transition(ms.status, 'FUND');
    ms.updated_at = now();
    milestones.set(ms.id, ms);

    await AuditService.logAction(ms.project_id, 'system', 'milestone_funded', {
      milestone_id: ms.id,
      amount: ms.amount,
      stripe_payment_intent_id: stripePaymentIntentId,
    });

    return ms;
  },

  /**
   * Webhook 回呼: Transfer 完成 → Released
   */
  async markReleased(milestoneId: string, stripeTransferId: string): Promise<Milestone> {
    const ms = getMilestoneOrThrow(milestoneId);
    ms.status = transition(ms.status, 'TRANSFER_COMPLETE');
    ms.updated_at = now();
    milestones.set(ms.id, ms);

    await AuditService.logAction(ms.project_id, 'system', 'payment_released', {
      milestone_id: ms.id,
      stripe_transfer_id: stripeTransferId,
      amount: ms.amount,
    });

    return ms;
  },

  // ── Test Helpers (Phase 0 only) ───────────────────────────

  _seedProject(data: Partial<ProjectRecord> & { id: string; client_id: string }): ProjectRecord {
    const proj: ProjectRecord = {
      id: data.id,
      client_id: data.client_id,
      freelancer_id: data.freelancer_id || null,
      status: data.status || 'in_progress',
      contract_status: data.contract_status || 'active',
      freelancer_stripe_account_id: 'freelancer_stripe_account_id' in data ? (data.freelancer_stripe_account_id ?? null) : `acct_${data.freelancer_id || 'test'}`,
    };
    projects.set(proj.id, proj);
    return proj;
  },

  _getProject(id: string) { return projects.get(id); },
  _getMilestone(id: string) { return milestones.get(id); },
  _clear() { projects.clear(); milestones.clear(); },
};
