// ============================================================
// POST /api/v1/files/upload - 取得檔案上傳 Presigned URL
// 對應文件: TrustCase_API_Specification.md §7.2 (submitDelivery)
// 對應 BDD: epic_transaction.feature US-TXN-002
// ============================================================

import { NextRequest, NextResponse } from 'next/server';
import { apiHandler } from '@/lib/api-handler';
import { config } from '@/lib/config';
import { ValidationError, MissingParameterError } from '@/lib/errors';
import { storageService } from '@/services/storage.service';
import type {
  FileUploadRequest,
  FileUploadResponse,
  FileUploadContext,
} from '@trustcase/types';

const VALID_CONTEXTS: FileUploadContext[] = [
  'deliverable',
  'avatar',
  'kyc',
  'evidence',
  'attachment',
];

/**
 * 驗證上傳請求參數
 * 對應 Module Spec §1.2 submitDelivery 前置條件
 */
function validateUploadRequest(body: Partial<FileUploadRequest>): FileUploadRequest {
  // ── 必要欄位檢查 ─────────────────────────────────────
  if (!body.file_name) throw new MissingParameterError('file_name');
  if (!body.file_type) throw new MissingParameterError('file_type');
  if (body.file_size === undefined || body.file_size === null) {
    throw new MissingParameterError('file_size');
  }
  if (!body.context) throw new MissingParameterError('context');

  // ── 檔案大小 (max 50MB) ──────────────────────────────
  if (typeof body.file_size !== 'number' || body.file_size <= 0) {
    throw new ValidationError(
      'file_size must be a positive number',
      'file_size'
    );
  }
  if (body.file_size > config.upload.maxSizeBytes) {
    throw new ValidationError(
      `File size exceeds limit of ${config.upload.maxSizeBytes / (1024 * 1024)}MB`,
      'file_size'
    );
  }

  // ── 檔案類型白名單 ───────────────────────────────────
  if (!config.upload.allowedTypes.includes(body.file_type)) {
    throw new ValidationError(
      `File type '${body.file_type}' is not allowed. Supported: ${config.upload.allowedTypes.join(', ')}`,
      'file_type'
    );
  }

  // ── Context 驗證 ──────────────────────────────────────
  if (!VALID_CONTEXTS.includes(body.context as FileUploadContext)) {
    throw new ValidationError(
      `Invalid context '${body.context}'. Must be one of: ${VALID_CONTEXTS.join(', ')}`,
      'context'
    );
  }

  return body as FileUploadRequest;
}

// ── Route Handler ────────────────────────────────────────────
export const POST = apiHandler(
  async (req: NextRequest) => {
    const rawBody = await req.json().catch(() => null);
    if (!rawBody || typeof rawBody !== 'object') {
      throw new ValidationError('Request body must be a valid JSON object');
    }

    const params = validateUploadRequest(rawBody);

    const { uploadUrl, fileKey, expiresAt } =
      await storageService.generatePresignedUploadUrl({
        context: params.context,
        fileName: params.file_name,
        fileType: params.file_type,
        contextId: params.context_id,
      });

    const body: FileUploadResponse = {
      upload_url: uploadUrl,
      file_key: fileKey,
      expires_at: expiresAt,
      max_size_bytes: config.upload.maxSizeBytes,
      allowed_types: config.upload.allowedTypes,
    };

    return NextResponse.json(body, { status: 200 });
  },
  { requireAuth: true }
);
