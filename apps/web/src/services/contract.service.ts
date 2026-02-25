// ============================================================
// TrustCase - ContractService
// 對應: TrustCase_Module_Specification.md §模組 4
// 對應 BDD: epic_spec.feature
//
// Phase 0: In-memory store
// Phase 1: Prisma + Supabase PostgreSQL
// ============================================================

import { randomUUID, createHash } from 'crypto';
import {
  NotFoundError,
  ForbiddenError,
  StateConflictError,
  MissingParameterError,
  ValidationError,
} from '../lib/errors';
import { AuditService } from './audit.service';
import type { Contract, ContractStatus } from '../lib/types';

// Phase 0: In-memory
interface ContractRecord extends Contract {
  signatures: {
    client?: { user_id: string; ip_address: string; signed_at: string };
    freelancer?: { user_id: string; ip_address: string; signed_at: string };
  };
}

// Project stub for authorization
interface ProjectStub {
  id: string;
  client_id: string;
  freelancer_id: string | null;
}

const contracts = new Map<string, ContractRecord>();
const projectStore = new Map<string, ProjectStub>();

function genId(prefix: string): string {
  return `${prefix}_${randomUUID().replace(/-/g, '').slice(0, 16)}`;
}

function now(): string {
  return new Date().toISOString();
}

export const ContractService = {

  /**
   * 生成合約
   *
   * 前置: projectId 存在, userId === client, spec 已確認
   * 後置: contract created with status='draft', content_hash 計算
   */
  async generate(
    projectId: string,
    userId: string,
    terms?: Record<string, unknown>
  ): Promise<ContractRecord> {
    const project = projectStore.get(projectId);
    if (!project) throw new NotFoundError('Project');
    if (project.client_id !== userId) {
      throw new ForbiddenError('Only the project client can generate a contract');
    }

    // 檢查是否已有 active 合約
    const existing = [...contracts.values()].find(
      (c) => c.project_id === projectId && c.status === 'active'
    );
    if (existing) {
      throw new StateConflictError('An active contract already exists for this project');
    }

    const contractTerms = terms || {
      scope: 'As defined in the project specification',
      payment_terms: 'Milestone-based escrow',
      ip_assignment: 'buyout',
      dispute_resolution: 'Platform mediation',
    };

    const termsStr = JSON.stringify(contractTerms, Object.keys(contractTerms).sort());
    const contentHash = `sha256:${createHash('sha256').update(termsStr).digest('hex')}`;

    const contract: ContractRecord = {
      id: genId('cont'),
      project_id: projectId,
      status: 'draft',
      terms: contractTerms,
      content_hash: contentHash,
      client_signed_at: null,
      freelancer_signed_at: null,
      created_at: now(),
      signatures: {},
    };

    contracts.set(contract.id, contract);

    await AuditService.logAction(projectId, userId, 'contract_generated', {
      contract_id: contract.id,
      content_hash: contentHash,
    });

    return contract;
  },

  /**
   * 簽署合約
   *
   * 前置: contract 存在, status in ['draft','pending'], userId 是參與者
   * 後置: 單方簽署 → status='pending'; 雙方簽署 → status='active'
   */
  async sign(
    contractId: string,
    userId: string,
    data: { agreed_to_terms: boolean; ip_address?: string }
  ): Promise<ContractRecord> {
    if (!data.agreed_to_terms) {
      throw new ValidationError('Must agree to terms to sign', 'agreed_to_terms');
    }

    const contract = contracts.get(contractId);
    if (!contract) throw new NotFoundError('Contract');

    if (contract.status !== 'draft' && contract.status !== 'pending') {
      throw new StateConflictError(`Cannot sign contract in '${contract.status}' status`);
    }

    const project = projectStore.get(contract.project_id);
    if (!project) throw new NotFoundError('Project');

    const isClient = project.client_id === userId;
    const isFreelancer = project.freelancer_id === userId;
    if (!isClient && !isFreelancer) {
      throw new ForbiddenError('Only project participants can sign the contract');
    }

    const sigData = {
      user_id: userId,
      ip_address: data.ip_address || '0.0.0.0',
      signed_at: now(),
    };

    if (isClient) {
      if (contract.signatures.client) {
        throw new StateConflictError('Client has already signed this contract');
      }
      contract.signatures.client = sigData;
      contract.client_signed_at = sigData.signed_at;
    } else {
      if (contract.signatures.freelancer) {
        throw new StateConflictError('Freelancer has already signed this contract');
      }
      contract.signatures.freelancer = sigData;
      contract.freelancer_signed_at = sigData.signed_at;
    }

    // 判斷狀態
    if (contract.signatures.client && contract.signatures.freelancer) {
      contract.status = 'active';
    } else {
      contract.status = 'pending';
    }

    contracts.set(contract.id, contract);

    await AuditService.logAction(contract.project_id, userId, 'contract_signed', {
      contract_id: contract.id,
      role: isClient ? 'client' : 'freelancer',
      status: contract.status,
    });

    return contract;
  },

  /**
   * 取得合約（含權限驗證）
   */
  async getById(contractId: string, userId?: string): Promise<ContractRecord | null> {
    const contract = contracts.get(contractId);
    if (!contract) return null;

    if (userId) {
      const project = projectStore.get(contract.project_id);
      if (project && project.client_id !== userId && project.freelancer_id !== userId) {
        throw new ForbiddenError('Only project participants can view this contract');
      }
    }

    return contract;
  },

  /**
   * 列出使用者的所有合約
   *
   * 前置: userId 存在
   * 後置: 返回使用者作為 client 或 freelancer 的所有合約
   */
  async listByUser(
    userId: string,
    opts: { status?: ContractStatus; limit?: number; cursor?: string } = {}
  ): Promise<{ data: ContractRecord[]; has_more: boolean; next_cursor?: string }> {
    // 找出使用者相關的 project IDs
    const userProjectIds = [...projectStore.values()]
      .filter((p) => p.client_id === userId || p.freelancer_id === userId)
      .map((p) => p.id);

    let list = [...contracts.values()]
      .filter((c) => userProjectIds.includes(c.project_id));

    if (opts.status) {
      list = list.filter((c) => c.status === opts.status);
    }

    list.sort((a, b) => b.created_at.localeCompare(a.created_at));

    const limit = opts.limit || 20;
    let startIdx = 0;
    if (opts.cursor) {
      const idx = list.findIndex((c) => c.id === opts.cursor);
      if (idx >= 0) startIdx = idx + 1;
    }

    const page = list.slice(startIdx, startIdx + limit + 1);
    const hasMore = page.length > limit;
    if (hasMore) page.pop();

    return { data: page, has_more: hasMore, next_cursor: hasMore ? page[page.length - 1]?.id : undefined };
  },

  /**
   * 生成合約 PDF 下載資料
   *
   * 前置: contract 存在, userId 是參與者
   * 後置: 返回 PDF 內容（Phase 0: 純文字 / Phase 1: puppeteer/react-pdf）
   *
   * Phase 0: 返回結構化 JSON（前端可用來渲染 PDF）
   * Phase 1: 在伺服器端生成 PDF binary
   */
  async generateDownloadData(
    contractId: string,
    userId: string
  ): Promise<{
    contract_id: string;
    file_name: string;
    content_type: string;
    content_hash: string;
    download_url: string;
    generated_at: string;
    contract_data: {
      project_id: string;
      status: ContractStatus;
      terms: Record<string, unknown>;
      signatures: Record<string, unknown>;
      client_signed_at: string | null;
      freelancer_signed_at: string | null;
      created_at: string;
    };
  }> {
    const contract = contracts.get(contractId);
    if (!contract) throw new NotFoundError('Contract');

    const project = projectStore.get(contract.project_id);
    if (project && project.client_id !== userId && project.freelancer_id !== userId) {
      throw new ForbiddenError('Only project participants can download this contract');
    }

    // Phase 0: Mock download URL
    // Phase 1: 用 puppeteer 生成 PDF → 上傳 S3 → 返回 presigned URL
    const token = randomUUID().replace(/-/g, '').slice(0, 32);
    const fileName = `contract_${contract.id}_${contract.status}.pdf`;
    const downloadUrl = `https://storage.trustcase.io/contracts/${contract.project_id}/${fileName}?token=${token}`;

    await AuditService.logAction(contract.project_id, userId, 'contract_downloaded', {
      contract_id: contract.id,
      content_hash: contract.content_hash,
    });

    return {
      contract_id: contract.id,
      file_name: fileName,
      content_type: 'application/pdf',
      content_hash: contract.content_hash,
      download_url: downloadUrl,
      generated_at: now(),
      contract_data: {
        project_id: contract.project_id,
        status: contract.status,
        terms: contract.terms,
        signatures: contract.signatures,
        client_signed_at: contract.client_signed_at,
        freelancer_signed_at: contract.freelancer_signed_at,
        created_at: contract.created_at,
      },
    };
  },

  /**
   * 依專案 ID 取得合約
   */
  async getByProject(projectId: string): Promise<ContractRecord | null> {
    return [...contracts.values()].find((c) => c.project_id === projectId) || null;
  },

  // Test helpers
  _seedProject(proj: ProjectStub) { projectStore.set(proj.id, proj); },
  _clear() { contracts.clear(); projectStore.clear(); },
};
