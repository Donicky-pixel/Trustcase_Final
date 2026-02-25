// ============================================================
// /api/v1/milestones/[milestone_id]/comments
//   POST — 新增留言
//   GET  — 列出留言
// 對應: TrustCase_API_Specification.md §7.2
// Phase 0: In-memory. Phase 1: Prisma / Stream Chat
// ============================================================

import { NextRequest, NextResponse } from 'next/server';
import { randomUUID } from 'crypto';
import { apiHandler } from '@/lib/api-handler';
import { MissingParameterError } from '@/lib/errors';

interface Comment {
  id: string;
  milestone_id: string;
  user_id: string;
  content: string;
  created_at: string;
}

// Phase 0: In-memory store
const comments: Comment[] = [];

export const POST = apiHandler(
  async (req, { params, auth }) => {
    const body = await req.json();
    if (!body.content) throw new MissingParameterError('content');

    const comment: Comment = {
      id: `cmt_${randomUUID().replace(/-/g, '').slice(0, 16)}`,
      milestone_id: params.milestone_id,
      user_id: auth!.userId,
      content: body.content,
      created_at: new Date().toISOString(),
    };
    comments.push(comment);
    return NextResponse.json(comment, { status: 201 });
  },
  { requireAuth: true }
);

export const GET = apiHandler(
  async (req, { params, auth }) => {
    const list = comments
      .filter((c) => c.milestone_id === params.milestone_id)
      .sort((a, b) => a.created_at.localeCompare(b.created_at));
    return NextResponse.json({ data: list, total: list.length });
  },
  { requireAuth: true }
);
