// ============================================================
// TrustCase - JWT 工具
// Phase 0: 自建 HMAC-SHA256 JWT 簽發與驗證
// Phase 1+: 遷移至 Clerk 時此檔案退役
// ============================================================

import { createHmac, randomUUID } from 'crypto';
import { config } from './config';
import type { JWTPayload, UserRole } from '@trustcase/types';

// ── Base64url Helpers ───────────────────────────────────────

function base64url(input: string | Buffer): string {
  const b = typeof input === 'string' ? Buffer.from(input, 'utf-8') : input;
  return b.toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

function fromBase64url(input: string): string {
  const padded = input
    .replace(/-/g, '+')
    .replace(/_/g, '/')
    + '='.repeat((4 - (input.length % 4)) % 4);
  return Buffer.from(padded, 'base64').toString('utf-8');
}

// ── HMAC-SHA256 Signing ─────────────────────────────────────

function sign(headerPayload: string, secret: string): string {
  return base64url(
    createHmac('sha256', secret).update(headerPayload).digest()
  );
}

// ── Public API ──────────────────────────────────────────────

/**
 * 簽發 JWT Token
 *
 * @param payload - Token 內容 (不含 iat/exp/jti，會自動產生)
 * @param ttlSeconds - 有效期 (秒)
 * @returns 完整的 JWT 字串 (header.payload.signature)
 */
export function signToken(
  payload: Omit<JWTPayload, 'iat' | 'exp' | 'jti'>,
  ttlSeconds: number
): string {
  const now = Math.floor(Date.now() / 1000);
  const fullPayload: JWTPayload = {
    ...payload,
    iat: now,
    exp: now + ttlSeconds,
    jti: randomUUID(),
  };

  const header = base64url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const body = base64url(JSON.stringify(fullPayload));
  const signature = sign(`${header}.${body}`, config.jwt.secret);

  return `${header}.${body}.${signature}`;
}

/**
 * 驗證 JWT Token 並返回解碼後的 payload
 *
 * @param token - 完整 JWT 字串
 * @returns 解碼後的 JWTPayload
 * @throws {Error} 簽名無效、Token 過期、格式錯誤
 */
export function verifyToken(token: string): JWTPayload {
  const parts = token.split('.');
  if (parts.length !== 3) {
    throw new Error('Invalid token format');
  }

  const [header, body, signature] = parts;

  // 1. 驗證簽名
  const expectedSignature = sign(`${header}.${body}`, config.jwt.secret);
  if (signature !== expectedSignature) {
    throw new Error('Invalid token signature');
  }

  // 2. 解碼 payload
  let payload: JWTPayload;
  try {
    payload = JSON.parse(fromBase64url(body));
  } catch {
    throw new Error('Invalid token payload');
  }

  // 3. 檢查過期
  const now = Math.floor(Date.now() / 1000);
  if (payload.exp <= now) {
    throw new Error('Token expired');
  }

  return payload;
}

/**
 * 產生 Access Token + Refresh Token 配對
 */
export function generateTokenPair(user: {
  id: string;
  email: string;
  role: UserRole;
  display_name: string;
}): {
  access_token: string;
  refresh_token: string;
  expires_at: string;
} {
  const basePayload = {
    sub: user.id,
    email: user.email,
    role: user.role,
    name: user.display_name,
  };

  const access_token = signToken(
    { ...basePayload, type: 'access' as const },
    config.jwt.accessTokenTTL
  );

  const refresh_token = signToken(
    { ...basePayload, type: 'refresh' as const },
    config.jwt.refreshTokenTTL
  );

  const expires_at = new Date(
    Date.now() + config.jwt.accessTokenTTL * 1000
  ).toISOString();

  return { access_token, refresh_token, expires_at };
}
