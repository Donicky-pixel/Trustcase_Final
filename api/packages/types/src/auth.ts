// ============================================================
// TrustCase - Auth 類型定義
// 對應文件: TrustCase_API_Specification.md §3 認證與授權
// 對應 BDD: epic_auth.feature
// ============================================================

// ── User Roles ─────────────────────────────────────────────

export type UserRole = 'client' | 'freelancer' | 'admin';

// ── Register ───────────────────────────────────────────────

export interface RegisterRequest {
  email: string;
  password: string;
  display_name: string;
  role: UserRole;
}

export interface RegisterResponse {
  user: AuthUser;
  access_token: string;
  refresh_token: string;
  expires_at: string;
}

// ── Login ──────────────────────────────────────────────────

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  user: AuthUser;
  access_token: string;
  refresh_token: string;
  expires_at: string;
}

// ── Refresh ────────────────────────────────────────────────

export interface RefreshRequest {
  refresh_token: string;
}

export interface RefreshResponse {
  access_token: string;
  refresh_token: string;
  expires_at: string;
}

// ── Logout ─────────────────────────────────────────────────

export interface LogoutRequest {
  refresh_token?: string;
}

export interface LogoutResponse {
  message: string;
}

// ── User (Auth Context) ────────────────────────────────────

export interface AuthUser {
  id: string;
  email: string;
  display_name: string;
  role: UserRole;
  is_verified: boolean;
  created_at: string;
}

// ── JWT ────────────────────────────────────────────────────

/** Access Token payload (encoded in JWT) */
export interface JWTPayload {
  /** Subject — User ID */
  sub: string;
  /** Email */
  email: string;
  /** User role */
  role: UserRole;
  /** Display name */
  name: string;
  /** Token type */
  type: 'access' | 'refresh';
  /** Issued at (Unix seconds) */
  iat: number;
  /** Expiration (Unix seconds) */
  exp: number;
  /** JWT ID — unique token identifier for revocation */
  jti: string;
}

// ── Internal User (DB row) ─────────────────────────────────

export interface UserRecord {
  id: string;
  email: string;
  display_name: string;
  password_hash: string;
  role: UserRole;
  is_verified: boolean;
  // Profile fields
  bio: string | null;
  avatar_url: string | null;
  portfolio_url: string | null;
  linkedin_url: string | null;
  linkedin_verified: boolean;
  github_url: string | null;
  github_linked: boolean;
  // Stripe
  stripe_customer_id: string | null;
  stripe_account_id: string | null;
  // Timestamps
  created_at: string;
  updated_at: string;
}
