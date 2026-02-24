// ============================================================
// TrustCase - S3 Storage Service
// 對應文件: TrustCase_API_Specification.md §7 (檔案上傳)
// ============================================================

import { randomUUID } from 'crypto';
import { config } from '@/lib/config';
import type { FileUploadContext } from '@trustcase/types';

/**
 * S3 Storage Service
 *
 * Phase 0: 產生 presigned URL 格式，但不實際呼叫 AWS SDK。
 * 當 S3 credentials 設定完成後，啟用真正的 @aws-sdk/client-s3 呼叫。
 */
export class StorageService {
  /**
   * 產生 S3 object key
   *
   * 格式: {context_prefix}/{context_id}/{uuid}/{sanitized_filename}
   * 例如: deliverables/proj_abc123/550e8400.../final_delivery.zip
   */
  buildObjectKey(
    context: FileUploadContext,
    fileName: string,
    contextId?: string
  ): string {
    const prefix = config.upload.contextPrefixes[context] || 'uploads';
    const id = contextId || 'general';
    const uuid = randomUUID();
    const sanitized = fileName.replace(/[^a-zA-Z0-9._-]/g, '_');
    return `${prefix}/${id}/${uuid}/${sanitized}`;
  }

  /**
   * 產生 presigned upload URL
   *
   * Phase 0 實作：回傳模擬的 presigned URL 結構。
   * Phase 1 替換為真正的 AWS SDK 呼叫：
   *   const command = new PutObjectCommand({ Bucket, Key, ContentType });
   *   const url = await getSignedUrl(s3Client, command, { expiresIn });
   */
  async generatePresignedUploadUrl(params: {
    context: FileUploadContext;
    fileName: string;
    fileType: string;
    contextId?: string;
  }): Promise<{
    uploadUrl: string;
    fileKey: string;
    expiresAt: string;
  }> {
    const { context, fileName, fileType, contextId } = params;
    const fileKey = this.buildObjectKey(context, fileName, contextId);

    const expiresAt = new Date(
      Date.now() + config.upload.presignedUrlExpirySeconds * 1000
    ).toISOString();

    // ── Phase 0: 模擬 presigned URL ──────────────────────
    // Phase 1: 改用 @aws-sdk/s3-request-presigner
    const bucket = config.s3.bucket;
    const region = config.s3.region;
    const uploadUrl =
      config.s3.accessKeyId
        ? `https://${bucket}.s3.${region}.amazonaws.com/${fileKey}?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Expires=${config.upload.presignedUrlExpirySeconds}&Content-Type=${encodeURIComponent(fileType)}`
        : `http://localhost:3000/api/v1/files/mock-upload/${fileKey}`;

    return { uploadUrl, fileKey, expiresAt };
  }

  /**
   * 產生檔案的公開存取 URL (用於下載/檢視)
   */
  getPublicUrl(fileKey: string): string {
    if (config.s3.cdnUrl) {
      return `${config.s3.cdnUrl}/${fileKey}`;
    }
    return `https://${config.s3.bucket}.s3.${config.s3.region}.amazonaws.com/${fileKey}`;
  }
}

/** 單例匯出 */
export const storageService = new StorageService();
