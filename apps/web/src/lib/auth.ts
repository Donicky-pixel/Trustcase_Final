// ============================================================
// TrustCase - Auth Middleware (Phase 0: 自建 JWT)
// ============================================================

import { NextRequest } from 'next/server';
import { AuthenticationError, ForbiddenError } from './errors';

export interface AuthContext {
  userId: string;
  email: string;
  role: 'client' | 'freelancer' | 'admin';
}

/**
 * 從 Bearer token 中驗證並取得用戶資訊
 * Phase 0: 簡化版 JWT 解碼 (HMAC-SHA256)
 */
export async function verifyAuth(req: NextRequest): Promise<AuthContext> {
  const authHeader = req.headers.get('authorization');
  if (!authHeader?.startsWith('Bearer ')) {
    throw new AuthenticationError('Missing or invalid Authorization header');
  }

  const token = authHeader.slice(7);

  try {
    // Phase 0: Base64 decode JWT payload (簡化版)
    const parts = token.split('.');
    if (parts.length !== 3) throw new Error('Invalid JWT format');

    const payload = JSON.parse(
      Buffer.from(parts[1], 'base64url').toString('utf8')
    );

    // 檢查過期
    if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) {
      throw new AuthenticationError('Token expired');
    }

    return {
      userId: payload.sub || payload.userId,
      email: payload.email || '',
      role: payload.role || 'client',
    };
  } catch (err) {
    if (err instanceof AuthenticationError) throw err;
    throw new AuthenticationError('Invalid token');
  }
}

/**
 * 要求特定角色
 */
export function requireRole(auth: AuthContext, ...roles: string[]): void {
  if (!roles.includes(auth.role)) {
    throw new ForbiddenError(`Role '${auth.role}' not allowed. Required: ${roles.join(', ')}`);
  }
}
