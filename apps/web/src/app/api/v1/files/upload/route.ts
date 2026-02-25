// ============================================================
// POST /api/v1/files/upload — 取得上傳 Presigned URL
// Phase 0: 回傳模擬 URL；Phase 1: 真實 S3 Presigned URL
//
// 對應文件: TrustCase_API_Specification.md §7
// ============================================================

import { NextRequest, NextResponse } from 'next/server';
import { apiHandler } from '@/lib/api-handler';
import { ValidationError, MissingParameterError } from '@/lib/errors';
import { randomUUID } from 'crypto';

const ALLOWED_TYPES = [
  'application/zip', 'application/pdf',
  'image/png', 'image/jpeg', 'image/gif',
  'video/mp4', 'text/plain',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];

const MAX_SIZE = 50 * 1024 * 1024; // 50MB

export const POST = apiHandler(
  async (req) => {
    const body = await req.json().catch(() => ({}));

    const { file_name, file_type, file_size, context } = body as {
      file_name?: string;
      file_type?: string;
      file_size?: number;
      context?: string; // 'deliverable' | 'kyc' | 'dispute_evidence' | 'avatar'
    };

    if (!file_name) throw new MissingParameterError('file_name');
    if (!file_type) throw new MissingParameterError('file_type');
    if (!file_size) throw new MissingParameterError('file_size');

    if (!ALLOWED_TYPES.includes(file_type)) {
      throw new ValidationError(`Unsupported file type: ${file_type}. Allowed: ${ALLOWED_TYPES.join(', ')}`, 'file_type');
    }

    if (file_size > MAX_SIZE) {
      throw new ValidationError(`File too large: ${file_size} bytes. Maximum: ${MAX_SIZE} bytes (50MB)`, 'file_size');
    }

    const fileId = `file_${randomUUID().replace(/-/g, '').slice(0, 16)}`;
    const key = `uploads/${context || 'general'}/${fileId}/${file_name}`;

    // Phase 0: Mock presigned URL
    // Phase 1: const url = await s3.getSignedUrl(new PutObjectCommand({...}))
    const presignedUrl = `https://${process.env.S3_BUCKET || 'trustcase-uploads'}.s3.amazonaws.com/${key}?X-Amz-SignedHeaders=host&X-Amz-Signature=mock_${fileId}`;

    return NextResponse.json({
      file_id: fileId,
      upload_url: presignedUrl,
      key,
      expires_in: 3600, // 1 hour
      max_size: MAX_SIZE,
    }, { status: 200 });
  },
  { requireAuth: true }
);
