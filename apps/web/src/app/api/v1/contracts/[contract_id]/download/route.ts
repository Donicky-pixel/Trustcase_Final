// ============================================================
// GET /api/v1/contracts/[contract_id]/download — 下載合約 PDF
// 對應: TrustCase_API_Specification.md §7.3
// 對應 BDD: epic_audit.feature (US-AUDIT-001)
//
// Phase 0: 返回結構化 JSON + mock download URL
//   前端可用 contract_data 渲染 client-side PDF
// Phase 1: 伺服器端 puppeteer 生成 PDF → S3 → presigned URL
//
// 回傳:
//   { contract_id, file_name, content_type, content_hash,
//     download_url, generated_at, contract_data }
// ============================================================

import { NextRequest, NextResponse } from 'next/server';
import { apiHandler } from '@/lib/api-handler';
import { ContractService } from '@/services/contract.service';

export const GET = apiHandler(
  async (req, { params, auth }) => {
    const result = await ContractService.generateDownloadData(
      params.contract_id,
      auth!.userId
    );
    return NextResponse.json(result);
  },
  { requireAuth: true }
);
