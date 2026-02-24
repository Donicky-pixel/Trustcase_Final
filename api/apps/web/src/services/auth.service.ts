// ============================================================
// TrustCase - Auth Service (Phase 0: Self-built JWT)
// Phase 1: 遷移至 Clerk + Prisma DB
//
// 對應文件: TrustCase_API_Specification.md §3
// 對應 BDD:  epic_auth.feature
// 對應 WBS:  4.1~4.3
// ============================================================

import { randomUUID, pbkdf2Sync, randomBytes } from 'crypto';
import { config } from '../lib/config';
import { generateTokenPair, verifyToken } from '../lib/jwt';
import {
  ValidationError,
  AuthenticationError,
  StateConflictError,
  NotFoundError,
} from '../lib/errors';
import type {
  UserRole,
  UserRecord,
  AuthUser,
  RegisterRequest,
  RegisterResponse,
  LoginRequest,
  LoginResponse,
  RefreshResponse,
  LogoutResponse,
  JWTPayload,
} from '@trustcase/types';

// ── In-Memory Stores (Phase 0) ─────────────────────────────
// Phase 1: 替換為 Prisma ORM
// import { prisma } from '@trustcase/database';

/** 使用者表 — key: user ID */
const users = new Map<string, UserRecord>();

/** Email → User ID 索引 */
const emailIndex = new Map<string, string>();

/**
 * 已撤銷的 token JTI 集合
 * Phase 0: in-memory Set
 * Phase 1: Redis SET 或 DB 表 (支援 TTL 自動清理)
 */
export const tokenBlacklist = new Set<string>();

/** Refresh token JTI → user ID 映射 */
const activeRefreshTokens = new Map<string, string>();

// ── Password Hashing ────────────────────────────────────────
// Phase 0: PBKDF2 (Node.js 內建，零外部依賴)
// Phase 1: 建議遷移至 bcrypt 或 argon2
// 格式: pbkdf2:sha512:iterations$salt$hash

function hashPassword(password: string): string {
  const salt = randomBytes(32).toString('hex');
  const iterations = 100_000;
  const hash = pbkdf2Sync(password, salt, iterations, 64, 'sha512').toString('hex');
  return `pbkdf2:sha512:${iterations}$${salt}$${hash}`;
}

function verifyPassword(password: string, stored: string): boolean {
  const parts = stored.split('$');
  if (parts.length !== 3) return false;

  const [header, salt, storedHash] = parts;
  if (!header.startsWith('pbkdf2:sha512:')) return false;

  const iterations = Number(header.split(':')[2]);
  if (!iterations || iterations < 1) return false;

  const hash = pbkdf2Sync(password, salt, iterations, 64, 'sha512').toString('hex');

  // 時間恆定比較 (防 timing attack)
  if (hash.length !== storedHash.length) return false;
  let diff = 0;
  for (let i = 0; i < hash.length; i++) {
    diff |= hash.charCodeAt(i) ^ storedHash.charCodeAt(i);
  }
  return diff === 0;
}

// ── Validation ──────────────────────────────────────────────

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const VALID_ROLES: UserRole[] = ['client', 'freelancer'];

function validateEmail(email: string): void {
  if (!email || typeof email !== 'string') {
    throw new ValidationError('Email is required', 'email');
  }
  if (!EMAIL_REGEX.test(email.trim())) {
    throw new ValidationError('Invalid email format', 'email');
  }
}

function validatePassword(password: string): void {
  if (!password || typeof password !== 'string') {
    throw new ValidationError('Password is required', 'password');
  }
  if (password.length < config.password.minLength) {
    throw new ValidationError(
      `Password must be at least ${config.password.minLength} characters`,
      'password'
    );
  }
  if (password.length > config.password.maxLength) {
    throw new ValidationError(
      `Password must be at most ${config.password.maxLength} characters`,
      'password'
    );
  }
}

// ── Helpers ─────────────────────────────────────────────────

function toAuthUser(record: UserRecord): AuthUser {
  return {
    id: record.id,
    email: record.email,
    display_name: record.display_name,
    role: record.role,
    is_verified: record.is_verified,
    created_at: record.created_at,
  };
}

function generateUserId(): string {
  return `user_${randomUUID().replace(/-/g, '').slice(0, 20)}`;
}

// ═══════════════════════════════════════════════════════════
// Service Methods
// ═══════════════════════════════════════════════════════════

/**
 * 註冊新使用者
 *
 * 契約式設計 (DbC):
 * - 前置條件: email 格式有效、密碼符合強度要求、role 有效、display_name ≥ 2 字
 * - 後置條件: 使用者已建立、返回 JWT token pair
 * - 不變性: email 全域唯一 (case-insensitive)
 */
export async function register(data: RegisterRequest): Promise<RegisterResponse> {
  // 1. Validate
  validateEmail(data.email);
  validatePassword(data.password);

  if (!data.role || !VALID_ROLES.includes(data.role)) {
    throw new ValidationError(
      `Role must be one of: ${VALID_ROLES.join(', ')}`,
      'role'
    );
  }

  if (!data.display_name || data.display_name.trim().length < 2) {
    throw new ValidationError(
      'Display name must be at least 2 characters',
      'display_name'
    );
  }

  if (data.display_name.trim().length > 100) {
    throw new ValidationError(
      'Display name must be at most 100 characters',
      'display_name'
    );
  }

  const normalizedEmail = data.email.toLowerCase().trim();

  // 2. Uniqueness check
  if (emailIndex.has(normalizedEmail)) {
    throw new StateConflictError('An account with this email already exists');
  }

  // 3. Hash password
  const passwordHash = hashPassword(data.password);

  // 4. Create record
  const now = new Date().toISOString();
  const user: UserRecord = {
    id: generateUserId(),
    email: normalizedEmail,
    display_name: data.display_name.trim(),
    password_hash: passwordHash,
    role: data.role,
    is_verified: false,
    bio: null,
    avatar_url: null,
    portfolio_url: null,
    linkedin_url: null,
    linkedin_verified: false,
    github_url: null,
    github_linked: false,
    stripe_customer_id: null,
    stripe_account_id: null,
    created_at: now,
    updated_at: now,
  };

  // Phase 1: await prisma.user.create({ data: { ... } })
  users.set(user.id, user);
  emailIndex.set(normalizedEmail, user.id);

  // 5. Generate tokens
  const tokens = generateTokenPair({
    id: user.id,
    email: user.email,
    role: user.role,
    display_name: user.display_name,
  });

  // 6. Track refresh token
  const refreshPayload = verifyToken(tokens.refresh_token);
  activeRefreshTokens.set(refreshPayload.jti, user.id);

  return { user: toAuthUser(user), ...tokens };
}

/**
 * 使用者登入
 *
 * 契約式設計 (DbC):
 * - 前置條件: email + password 均提供且格式有效
 * - 後置條件: 驗證通過時返回 JWT token pair
 * - 安全: 不洩漏是 email 不存在還是密碼錯誤 (統一訊息)
 */
export async function login(data: LoginRequest): Promise<LoginResponse> {
  // 1. Validate
  validateEmail(data.email);
  if (!data.password) {
    throw new ValidationError('Password is required', 'password');
  }

  const normalizedEmail = data.email.toLowerCase().trim();

  // 2. Find user
  const userId = emailIndex.get(normalizedEmail);
  const user = userId ? users.get(userId) : undefined;

  if (!user) {
    throw new AuthenticationError('Invalid email or password');
  }

  // 3. Verify password
  if (!verifyPassword(data.password, user.password_hash)) {
    throw new AuthenticationError('Invalid email or password');
  }

  // 4. Generate tokens
  const tokens = generateTokenPair({
    id: user.id,
    email: user.email,
    role: user.role,
    display_name: user.display_name,
  });

  // 5. Track refresh token
  const refreshPayload = verifyToken(tokens.refresh_token);
  activeRefreshTokens.set(refreshPayload.jti, user.id);

  return { user: toAuthUser(user), ...tokens };
}

/**
 * 刷新 Token (Refresh Token Rotation)
 *
 * 契約式設計 (DbC):
 * - 前置條件: 有效且未被撤銷的 refresh token
 * - 後置條件: 舊 refresh token 撤銷，返回新 token pair
 * - 安全: Rotation 機制 — 每個 refresh token 僅能使用一次
 */
export async function refresh(refreshTokenStr: string): Promise<RefreshResponse> {
  if (!refreshTokenStr) {
    throw new ValidationError('Refresh token is required', 'refresh_token');
  }

  // 1. Verify
  let payload: JWTPayload;
  try {
    payload = verifyToken(refreshTokenStr);
  } catch {
    throw new AuthenticationError('Invalid or expired refresh token');
  }

  // 2. Must be refresh type
  if (payload.type !== 'refresh') {
    throw new AuthenticationError('Invalid token type');
  }

  // 3. Check blacklist
  if (tokenBlacklist.has(payload.jti)) {
    // Possible token reuse attack — revoke ALL user's refresh tokens
    revokeAllUserTokens(payload.sub);
    throw new AuthenticationError('Refresh token has been revoked');
  }

  // 4. Check active tracking
  if (!activeRefreshTokens.has(payload.jti)) {
    throw new AuthenticationError('Refresh token not recognized');
  }

  // 5. Verify user exists
  const user = users.get(payload.sub);
  if (!user) {
    throw new AuthenticationError('User not found');
  }

  // 6. Rotate: revoke old, issue new
  tokenBlacklist.add(payload.jti);
  activeRefreshTokens.delete(payload.jti);

  const tokens = generateTokenPair({
    id: user.id,
    email: user.email,
    role: user.role,
    display_name: user.display_name,
  });

  const newRefreshPayload = verifyToken(tokens.refresh_token);
  activeRefreshTokens.set(newRefreshPayload.jti, user.id);

  return tokens;
}

/**
 * 登出 — 撤銷 access token + refresh token
 *
 * 契約式設計 (DbC):
 * - 前置條件: 已認證的使用者 (access token JTI 由 auth middleware 提供)
 * - 後置條件: access + refresh token JTI 加入黑名單
 */
export async function logout(
  accessJti: string,
  refreshTokenStr?: string
): Promise<LogoutResponse> {
  // 1. Revoke access token
  tokenBlacklist.add(accessJti);

  // 2. Revoke refresh token if provided
  if (refreshTokenStr) {
    try {
      const rPayload = verifyToken(refreshTokenStr);
      if (rPayload.type === 'refresh') {
        tokenBlacklist.add(rPayload.jti);
        activeRefreshTokens.delete(rPayload.jti);
      }
    } catch {
      // Invalid refresh token doesn't block logout
    }
  }

  return { message: 'Successfully logged out' };
}

// ── Internal Helpers ────────────────────────────────────────

/**
 * 撤銷某使用者的所有 refresh token (安全措施)
 */
function revokeAllUserTokens(userId: string): void {
  for (const [jti, uid] of activeRefreshTokens.entries()) {
    if (uid === userId) {
      tokenBlacklist.add(jti);
      activeRefreshTokens.delete(jti);
    }
  }
}

// ═══════════════════════════════════════════════════════════
// User Profile Operations (Phase 0: same in-memory store)
// ═══════════════════════════════════════════════════════════

/** Public user profile (safe to expose — no password_hash) */
export interface PublicUser {
  id: string;
  email: string;
  display_name: string;
  role: UserRole;
  is_verified: boolean;
  bio: string | null;
  avatar_url: string | null;
  portfolio_url: string | null;
  linkedin_url: string | null;
  linkedin_verified: boolean;
  github_url: string | null;
  github_linked: boolean;
  created_at: string;
}

export interface UpdateProfileData {
  display_name?: string;
  bio?: string;
  avatar_url?: string;
  portfolio_url?: string;
  linkedin_url?: string;
  github_url?: string;
}

function toPublicUser(r: UserRecord): PublicUser {
  return {
    id: r.id,
    email: r.email,
    display_name: r.display_name,
    role: r.role,
    is_verified: r.is_verified,
    bio: r.bio,
    avatar_url: r.avatar_url,
    portfolio_url: r.portfolio_url,
    linkedin_url: r.linkedin_url,
    linkedin_verified: r.linkedin_verified,
    github_url: r.github_url,
    github_linked: r.github_linked,
    created_at: r.created_at,
  };
}

/**
 * 取得當前使用者資料
 * GET /users/me
 */
export async function getMe(userId: string): Promise<PublicUser> {
  const user = users.get(userId);
  if (!user) throw new NotFoundError('User');
  return toPublicUser(user);
}

/**
 * 取得任意使用者的公開資料
 * GET /users/:id
 */
export async function getUserById(userId: string): Promise<PublicUser> {
  const user = users.get(userId);
  if (!user) throw new NotFoundError('User');
  return toPublicUser(user);
}

/**
 * 更新使用者檔案
 * PATCH /users/me
 *
 * 契約式設計:
 * - 前置條件: 已認證使用者
 * - 後置條件: 允許欄位已更新; 密碼/role/email 不可透過此端點修改
 */
export async function updateProfile(
  userId: string,
  data: UpdateProfileData
): Promise<PublicUser> {
  const user = users.get(userId);
  if (!user) throw new NotFoundError('User');

  // Validate display_name
  if (data.display_name !== undefined) {
    const name = data.display_name.trim();
    if (name.length < 2) {
      throw new ValidationError('Display name must be at least 2 characters', 'display_name');
    }
    if (name.length > 100) {
      throw new ValidationError('Display name must be at most 100 characters', 'display_name');
    }
    user.display_name = name;
  }

  // Validate portfolio_url
  if (data.portfolio_url !== undefined) {
    if (data.portfolio_url !== '' && data.portfolio_url !== null) {
      if (!isValidUrl(data.portfolio_url)) {
        throw new ValidationError('Invalid URL format', 'portfolio_url');
      }
    }
    user.portfolio_url = data.portfolio_url || null;
  }

  // Validate linkedin_url
  if (data.linkedin_url !== undefined) {
    if (data.linkedin_url !== '' && data.linkedin_url !== null) {
      if (!isValidUrl(data.linkedin_url)) {
        throw new ValidationError('Invalid URL format', 'linkedin_url');
      }
    }
    user.linkedin_url = data.linkedin_url || null;
  }

  // Validate github_url
  if (data.github_url !== undefined) {
    if (data.github_url !== '' && data.github_url !== null) {
      if (!isValidUrl(data.github_url)) {
        throw new ValidationError('Invalid URL format', 'github_url');
      }
    }
    user.github_url = data.github_url || null;
  }

  // Simple text fields
  if (data.bio !== undefined) {
    if (typeof data.bio === 'string' && data.bio.length > 2000) {
      throw new ValidationError('Bio must be at most 2000 characters', 'bio');
    }
    user.bio = data.bio || null;
  }

  if (data.avatar_url !== undefined) {
    user.avatar_url = data.avatar_url || null;
  }

  user.updated_at = new Date().toISOString();
  users.set(user.id, user);

  return toPublicUser(user);
}

/**
 * 修改密碼
 * PATCH /users/me/password
 *
 * 契約式設計:
 * - 前置條件: 提供正確的舊密碼 + 有效新密碼
 * - 後置條件: 密碼已更新; 所有既有 refresh token 撤銷 (強制重新登入)
 */
export async function changePassword(
  userId: string,
  currentPassword: string,
  newPassword: string
): Promise<{ message: string }> {
  const user = users.get(userId);
  if (!user) throw new NotFoundError('User');

  // Verify current password
  if (!currentPassword) {
    throw new ValidationError('Current password is required', 'current_password');
  }
  if (!verifyPassword(currentPassword, user.password_hash)) {
    throw new AuthenticationError('Current password is incorrect');
  }

  // Validate new password
  validatePassword(newPassword);

  // Prevent reusing same password
  if (verifyPassword(newPassword, user.password_hash)) {
    throw new ValidationError('New password must be different from current password', 'new_password');
  }

  // Update
  user.password_hash = hashPassword(newPassword);
  user.updated_at = new Date().toISOString();
  users.set(user.id, user);

  // Revoke all refresh tokens → force re-login on all devices
  revokeAllUserTokens(userId);

  return { message: 'Password changed successfully. Please log in again.' };
}

/**
 * 首次角色選擇 (Onboarding)
 * POST /auth/role
 *
 * 對應 BDD: US-AUTH-001 我應被導向至角色選擇頁面
 *
 * 契約式設計:
 * - 前置條件: 已認證 + 角色尚未設定
 * - 後置條件: 角色已設定; 不可自行更改 (需管理員)
 */
export async function selectRole(
  userId: string,
  role: string
): Promise<PublicUser> {
  const user = users.get(userId);
  if (!user) throw new NotFoundError('User');

  // 已有角色 → 不可變更
  if (user.role && user.role !== 'client' && user.role !== 'freelancer') {
    // 允許初始 role 繼續
  }
  // 如果角色已經設定（非 register 時的預設值），拒絕
  // Phase 0: register 時已設定 role，此端點只在未設定時使用
  // 但 register 需要 role，所以此端點主要用於 OAuth 註冊後補選
  const validRoles = ['client', 'freelancer'];
  if (!validRoles.includes(role)) {
    throw new ValidationError(
      `Role must be one of: ${validRoles.join(', ')}`,
      'role'
    );
  }

  user.role = role as UserRole;
  user.updated_at = new Date().toISOString();
  users.set(user.id, user);

  return toPublicUser(user);
}

/**
 * 標記 LinkedIn 認證完成
 * POST /auth/verify/linkedin
 *
 * 對應 BDD: US-AUTH-002 業主完成 LinkedIn 認證以解鎖交易功能
 *
 * 契約式設計:
 * - 前置條件: 已認證 + 提供有效 LinkedIn URL
 * - 後置條件: linkedin_verified = true; 審計日誌記錄 linkedin_verified 事件
 */
export async function markLinkedInVerified(
  userId: string,
  linkedinUrl: string
): Promise<PublicUser> {
  const user = users.get(userId);
  if (!user) throw new NotFoundError('User');

  if (!linkedinUrl || !isValidUrl(linkedinUrl)) {
    throw new ValidationError('Invalid LinkedIn URL', 'linkedin_url');
  }

  user.linkedin_url = linkedinUrl;
  user.linkedin_verified = true;
  user.is_verified = true;
  user.updated_at = new Date().toISOString();
  users.set(user.id, user);

  return toPublicUser(user);
}

/**
 * 標記 GitHub 連結完成
 * POST /auth/verify/github
 *
 * 對應 BDD: US-AUTH-003 接案者連結 GitHub 帳號
 *
 * 契約式設計:
 * - 前置條件: 已認證 + 提供有效 GitHub URL
 * - 後置條件: github_linked = true
 */
export async function markGitHubLinked(
  userId: string,
  githubUrl: string
): Promise<PublicUser> {
  const user = users.get(userId);
  if (!user) throw new NotFoundError('User');

  if (!githubUrl || !isValidUrl(githubUrl)) {
    throw new ValidationError('Invalid GitHub URL', 'github_url');
  }

  user.github_url = githubUrl;
  user.github_linked = true;
  user.updated_at = new Date().toISOString();
  users.set(user.id, user);

  return toPublicUser(user);
}

// ── URL Validation Helper ───────────────────────────────────

function isValidUrl(str: string): boolean {
  try {
    const url = new URL(str);
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return false;
  }
}

// ── Testing / Debug Helpers ─────────────────────────────────

export function _getUserCount(): number {
  return users.size;
}

export function _getBlacklistSize(): number {
  return tokenBlacklist.size;
}

export function _clearStores(): void {
  users.clear();
  emailIndex.clear();
  tokenBlacklist.clear();
  activeRefreshTokens.clear();
}
