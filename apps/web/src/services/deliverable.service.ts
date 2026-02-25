// ============================================================
// TrustCase - DeliverableService
// 對應: TrustCase_Module_Specification.md §1.2 後置條件
// 對應 BDD: epic_transaction.feature (US-TXN-002)
//
// 職責:
//   1. 生成交付物下載用 Presigned URL
//   2. 驗證交付物 SHA-256 Hash 完整性（防篡改）
//
// Phase 0: In-memory + mock S3 URL
// Phase 1: S3 SDK + real hash verification
// ============================================================

import { createHash, randomUUID } from 'crypto';
import {
  NotFoundError,
  ForbiddenError,
  StateConflictError,
} from '../lib/errors';
import { AuditService } from './audit.service';
import type { Milestone, DeliveryInfo } from '../lib/types';

// ── Phase 0: 透過 MilestoneService 的 in-memory store 取得資料 ──
// 這裡使用一個 lightweight reference，避免循環依賴
// Phase 1: 改用 Prisma query

interface MilestoneWithProject {
  milestone: Milestone;
  project: {
    id: string;
    client_id: string;
    freelancer_id: string | null;
  };
}

// Phase 0: 外部注入 resolver
let milestoneResolver: ((id: string) => MilestoneWithProject | null) | null = null;

export const DeliverableService = {

  /**
   * 註冊 milestone resolver (Phase 0 依賴注入)
   * 在 app 啟動時呼叫，避免循環 import
   */
  setMilestoneResolver(resolver: (id: string) => MilestoneWithProject | null): void {
    milestoneResolver = resolver;
  },

  /**
   * 根據 milestone_id 取得交付物資訊
   * 驗證使用者是專案參與者
   */
  _getDeliveryOrThrow(milestoneId: string, userId: string): { delivery: DeliveryInfo; milestone: Milestone; projectId: string } {
    if (!milestoneResolver) {
      throw new Error('DeliverableService: milestoneResolver not set. Call setMilestoneResolver() first.');
    }

    const result = milestoneResolver(milestoneId);
    if (!result) throw new NotFoundError('Milestone');

    const { milestone, project } = result;

    // 權限: 只有參與者
    if (project.client_id !== userId && project.freelancer_id !== userId) {
      throw new ForbiddenError('Only project participants can access deliverables');
    }

    // 必須有交付物
    if (!milestone.delivery) {
      throw new StateConflictError('No deliverable has been submitted for this milestone');
    }

    return { delivery: milestone.delivery, milestone, projectId: project.id };
  },

  /**
   * 生成交付物下載 Presigned URL
   *
   * 前置:
   *   1. milestone 存在且有 delivery
   *   2. userId 是專案參與者
   *   3. milestone.status 至少是 'submitted'
   *
   * 後置:
   *   1. 返回 presigned GET URL (有效期 1 小時)
   *   2. 審計: deliverable_downloaded
   *
   * Phase 0: Mock URL
   * Phase 1: S3.getSignedUrl('getObject', { Bucket, Key, Expires })
   */
  async getDownloadUrl(
    milestoneId: string,
    userId: string
  ): Promise<{
    download_url: string;
    file_name: string;
    file_size: number;
    content_hash: string;
    expires_at: string;
  }> {
    const { delivery, milestone, projectId } = this._getDeliveryOrThrow(milestoneId, userId);

    // 狀態檢查: 至少要 submitted 才能下載
    const downloadableStatuses = ['submitted', 'approved', 'released'];
    if (!downloadableStatuses.includes(milestone.status)) {
      throw new StateConflictError(
        `Cannot download deliverable when milestone is '${milestone.status}'. ` +
        `Must be one of: ${downloadableStatuses.join(', ')}`
      );
    }

    // Phase 0: Mock presigned URL
    // Phase 1: const url = await s3.getSignedUrlPromise('getObject', { Bucket, Key, Expires: 3600 })
    const expiresAt = new Date(Date.now() + 3600 * 1000).toISOString();
    const token = randomUUID().replace(/-/g, '').slice(0, 32);
    const downloadUrl = `${delivery.file_url}?X-Amz-Signature=${token}&X-Amz-Expires=3600`;

    await AuditService.logAction(projectId, userId, 'deliverable_downloaded', {
      milestone_id: milestoneId,
      file_name: delivery.file_name,
      file_size: delivery.file_size,
      content_hash: delivery.content_hash,
    });

    return {
      download_url: downloadUrl,
      file_name: delivery.file_name,
      file_size: delivery.file_size,
      content_hash: delivery.content_hash,
      expires_at: expiresAt,
    };
  },

  /**
   * 驗證交付物 Hash 完整性
   *
   * 前置:
   *   1. milestone 存在且有 delivery
   *   2. userId 是專案參與者
   *
   * 後置:
   *   1. 返回 stored hash vs recalculated hash
   *   2. valid = true 當且僅當兩者相等
   *   3. 審計: deliverable_verified
   *
   * Phase 0: 比對 stored hash（因為沒有真實檔案可重算）
   * Phase 1: 從 S3 下載檔案 → 重新計算 SHA-256 → 比對 DB hash
   */
  async verifyIntegrity(
    milestoneId: string,
    userId: string,
    providedHash?: string
  ): Promise<{
    valid: boolean;
    stored_hash: string;
    calculated_hash: string;
    verified_at: string;
    milestone_id: string;
    file_name: string;
  }> {
    const { delivery, milestone, projectId } = this._getDeliveryOrThrow(milestoneId, userId);

    const storedHash = delivery.content_hash;

    // Phase 0: 無法真的從 S3 下載檔案重算
    // 若使用者提供 hash → 比對使用者提供的 vs stored
    // 若未提供 → Phase 0 回傳 stored hash 自比（永遠 valid）
    // Phase 1: 從 S3 getObject → createHash('sha256') → compare
    let calculatedHash: string;

    if (providedHash) {
      // 使用者提供的 hash（例如本地計算後上傳比對）
      calculatedHash = providedHash.startsWith('sha256:')
        ? providedHash
        : `sha256:${providedHash}`;
    } else {
      // Phase 0: 模擬從 S3 重新計算（直接用 stored）
      // Phase 1: const obj = await s3.getObject({ Bucket, Key }); calculatedHash = sha256(obj.Body)
      calculatedHash = storedHash;
    }

    const valid = storedHash === calculatedHash;
    const verifiedAt = new Date().toISOString();

    await AuditService.logAction(projectId, userId, 'deliverable_verified', {
      milestone_id: milestoneId,
      file_name: delivery.file_name,
      stored_hash: storedHash,
      calculated_hash: calculatedHash,
      valid,
      provided_by_user: !!providedHash,
    });

    return {
      valid,
      stored_hash: storedHash,
      calculated_hash: calculatedHash,
      verified_at: verifiedAt,
      milestone_id: milestoneId,
      file_name: delivery.file_name,
    };
  },
};
