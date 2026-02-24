// ============================================================
// TrustCase - 認證與授權核心
// Phase 0: 自建 JWT 認證
// Phase 1+: 遷移至 Clerk SDK (替換 verifyAuth 實作)
//
// 對應文件: TrustCase_API_Specification.md §3
// 對應 BDD: epic_auth.feature
// 對應 WBS: 4.1 ~ 4.3
// ============================================================

import { NextRequest } from 'next/server';
import { AuthenticationError, ForbiddenError } from './errors';
import { verifyToken } from './jwt';
import { tokenBlacklist } from '../services/auth.service';
import type { JWTPayload, UserRole } from '@trustcase/types';

// ── Types ───────────────────────────────────────────────────

export type { UserRole };

/**
 * 每個已驗證請求都會攜帶的認證上下文
 * Phase 0: 從自建 JWT 解析
 * Phase 1: 從 Clerk Session Token 解析
 */
export interface AuthContext {
  /** User ID (e.g. "user_xxx") */
  userId: string;
  /** 使用者角色 */
  role: UserRole;
  /** Email */
  email: string;
  /** Display name */
  displayName: string;
  /** JWT ID (用於 token revocation) */
  jti: string;
}

// ── Token Verification ──────────────────────────────────────

/**
 * 從 Request 的 Authorization header 提取並驗證 JWT
 *
 * @throws {AuthenticationError} Token 遺失、無效或已被撤銷
 */
export async function verifyAuth(req: NextRequest): Promise<AuthContext> {
  const authHeader = req.headers.get('authorization');

  if (!authHeader?.startsWith('Bearer ')) {
    throw new AuthenticationError('Missing or invalid Authorization header');
  }

  const token = authHeader.slice(7);
  if (!token) {
    throw new AuthenticationError('Missing token');
  }

  // 1. 驗證 JWT 簽名 + 過期
  let payload: JWTPayload;
  try {
    payload = verifyToken(token);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Invalid token';
    throw new AuthenticationError(message);
  }

  // 2. 確認是 access token (不接受 refresh token)
  if (payload.type !== 'access') {
    throw new AuthenticationError('Invalid token type');
  }

  // 3. 檢查 token 是否已被撤銷 (logout)
  if (tokenBlacklist.has(payload.jti)) {
    throw new AuthenticationError('Token has been revoked');
  }

  return {
    userId: payload.sub,
    role: payload.role,
    email: payload.email,
    displayName: payload.name,
    jti: payload.jti,
  };
}

// ── Guard Helpers ───────────────────────────────────────────

/**
 * 要求已認證 — 回傳 AuthContext，失敗拋 401
 */
export async function requireAuth(req: NextRequest): Promise<AuthContext> {
  return verifyAuth(req);
}

/**
 * 要求特定角色 — 失敗拋 403
 */
export async function requireRole(
  req: NextRequest,
  ...allowedRoles: UserRole[]
): Promise<AuthContext> {
  const auth = await verifyAuth(req);

  if (!allowedRoles.includes(auth.role)) {
    throw new ForbiddenError(
      `This action requires one of the following roles: ${allowedRoles.join(', ')}`
    );
  }

  return auth;
}

/**
 * 專案層級權限檢查 — 確認使用者是專案參與者
 */
export function requireProjectAccess(
  auth: AuthContext,
  project: { client_id: string; freelancer_id: string | null }
): void {
  if (auth.role === 'admin') return;

  if (
    auth.userId !== project.client_id &&
    auth.userId !== project.freelancer_id
  ) {
    throw new ForbiddenError('You do not have access to this project');
  }
}

/**
 * 檢查使用者是否為專案業主
 */
export function requireProjectOwner(
  auth: AuthContext,
  project: { client_id: string }
): void {
  if (auth.role === 'admin') return;

  if (auth.userId !== project.client_id) {
    throw new ForbiddenError('Only the project owner can perform this action');
  }
}
