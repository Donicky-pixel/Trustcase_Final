// ============================================================
// TrustCase - User Service
// 對應文件: TrustCase_Architecture.md §3.3 Auth Service
// 對應 BDD:  epic_auth.feature (US-AUTH-001~003)
// 對應 WBS:  4.2 使用者管理
// ============================================================

import type { UserRole } from '@/lib/auth';

// ── Types ───────────────────────────────────────────────────

/** 本地 DB User record */
export interface DbUser {
  id: string;
  clerk_id: string;
  email: string;
  role: UserRole | null;
  display_name: string | null;
  avatar_url: string | null;
  bio: string | null;
  linkedin_url: string | null;
  linkedin_verified: boolean;
  github_url: string | null;
  github_linked: boolean;
  portfolio_url: string | null;
  stripe_customer_id: string | null;
  stripe_account_id: string | null;
  is_active: boolean;
  kyc_status: 'none' | 'pending' | 'approved' | 'rejected';
  created_at: Date;
  updated_at: Date;
}

/** Clerk Webhook payload for user events */
export interface ClerkUserPayload {
  id: string;                     // Clerk User ID
  email_addresses: Array<{
    email_address: string;
    id: string;
    verification: { status: string };
  }>;
  first_name: string | null;
  last_name: string | null;
  image_url: string | null;
  public_metadata: Record<string, unknown>;
  external_accounts?: Array<{
    provider: string;             // 'oauth_google' | 'oauth_github' | 'oauth_linkedin'
    email_address: string;
    username: string | null;
    image_url: string | null;
  }>;
  created_at: number;             // Unix ms
  updated_at: number;
}

export interface UpdateProfileData {
  display_name?: string;
  bio?: string;
  portfolio_url?: string;
  linkedin_url?: string;
  github_url?: string;
  avatar_url?: string;
}

// ── In-memory store (Phase 0) ───────────────────────────────
// Phase 1: 替換為 Prisma Client 查詢
// import { prisma } from '@trustcase/database';

const userStore = new Map<string, DbUser>();
const clerkIdIndex = new Map<string, string>(); // clerkId → userId
const emailIndex = new Map<string, string>();    // email → userId

let userCounter = 0;

function generateUserId(): string {
  userCounter++;
  return `user_${Date.now().toString(36)}${userCounter.toString(36).padStart(4, '0')}`;
}

// ── Service Implementation ──────────────────────────────────

class UserService {
  /**
   * 根據本地 DB ID 取得使用者
   */
  async getUserById(userId: string): Promise<DbUser | null> {
    // Phase 1: return prisma.user.findUnique({ where: { id: userId } });
    return userStore.get(userId) ?? null;
  }

  /**
   * 根據 Clerk ID 取得使用者
   */
  async getUserByClerkId(clerkId: string): Promise<DbUser | null> {
    // Phase 1: return prisma.user.findUnique({ where: { clerk_id: clerkId } });
    const userId = clerkIdIndex.get(clerkId);
    return userId ? (userStore.get(userId) ?? null) : null;
  }

  /**
   * 根據 Email 取得使用者
   */
  async getUserByEmail(email: string): Promise<DbUser | null> {
    const userId = emailIndex.get(email.toLowerCase());
    return userId ? (userStore.get(userId) ?? null) : null;
  }

  /**
   * 從 Clerk Webhook 建立本地使用者記錄
   * 對應 BDD: US-AUTH-001 系統應建立我的基本帳號資料
   *
   * Phase 1:
   *   return prisma.user.create({ data: { ... } });
   */
  async createFromClerk(payload: ClerkUserPayload): Promise<DbUser> {
    const existing = await this.getUserByClerkId(payload.id);
    if (existing) return existing;

    const primaryEmail =
      payload.email_addresses[0]?.email_address || '';

    const displayName = [payload.first_name, payload.last_name]
      .filter(Boolean)
      .join(' ') || primaryEmail.split('@')[0];

    // 檢查是否有 GitHub 或 LinkedIn external account
    const githubAccount = payload.external_accounts?.find(
      (a) => a.provider === 'oauth_github'
    );
    const linkedinAccount = payload.external_accounts?.find(
      (a) => a.provider === 'oauth_linkedin' || a.provider === 'oauth_linkedin_oidc'
    );

    const user: DbUser = {
      id: generateUserId(),
      clerk_id: payload.id,
      email: primaryEmail,
      role: null, // 尚未選角色 → 導向 /onboarding/role
      display_name: displayName,
      avatar_url: payload.image_url,
      bio: null,
      linkedin_url: linkedinAccount
        ? `https://linkedin.com/in/${linkedinAccount.username || ''}`
        : null,
      linkedin_verified: !!linkedinAccount,
      github_url: githubAccount
        ? `https://github.com/${githubAccount.username || ''}`
        : null,
      github_linked: !!githubAccount,
      portfolio_url: null,
      stripe_customer_id: null,
      stripe_account_id: null,
      is_active: true,
      kyc_status: 'none',
      created_at: new Date(payload.created_at),
      updated_at: new Date(payload.updated_at),
    };

    userStore.set(user.id, user);
    clerkIdIndex.set(user.clerk_id, user.id);
    emailIndex.set(user.email.toLowerCase(), user.id);

    return user;
  }

  /**
   * 從 Clerk Webhook 同步使用者資料更新
   * 對應 Webhook: user.updated
   */
  async syncFromClerk(payload: ClerkUserPayload): Promise<DbUser | null> {
    const user = await this.getUserByClerkId(payload.id);
    if (!user) return null;

    const primaryEmail =
      payload.email_addresses[0]?.email_address || user.email;

    const githubAccount = payload.external_accounts?.find(
      (a) => a.provider === 'oauth_github'
    );
    const linkedinAccount = payload.external_accounts?.find(
      (a) => a.provider === 'oauth_linkedin' || a.provider === 'oauth_linkedin_oidc'
    );

    // 更新可同步欄位
    user.email = primaryEmail;
    user.avatar_url = payload.image_url ?? user.avatar_url;
    user.updated_at = new Date();

    if (payload.first_name || payload.last_name) {
      const name = [payload.first_name, payload.last_name]
        .filter(Boolean)
        .join(' ');
      if (name) user.display_name = name;
    }

    // 自動偵測 OAuth 連結狀態
    if (githubAccount && !user.github_linked) {
      user.github_linked = true;
      user.github_url =
        `https://github.com/${githubAccount.username || ''}`;
    }
    if (linkedinAccount && !user.linkedin_verified) {
      user.linkedin_verified = true;
      user.linkedin_url =
        `https://linkedin.com/in/${linkedinAccount.username || ''}`;
    }

    // Phase 1: prisma.user.update({ where: { id: user.id }, data: { ... } });
    userStore.set(user.id, user);
    emailIndex.set(user.email.toLowerCase(), user.id);

    return user;
  }

  /**
   * 軟刪除使用者
   * 對應 Webhook: user.deleted
   */
  async softDelete(clerkId: string): Promise<boolean> {
    const user = await this.getUserByClerkId(clerkId);
    if (!user) return false;

    user.is_active = false;
    user.updated_at = new Date();

    // Phase 1: prisma.user.update({ where: { id: user.id }, data: { is_active: false } });
    userStore.set(user.id, user);
    return true;
  }

  /**
   * 設定使用者角色 (首次 Onboarding)
   * 對應 BDD: US-AUTH-001 我應被導向至角色選擇頁面
   *
   * 規則: 角色一旦設定不可自行更改 (需管理員)
   */
  async setRole(userId: string, role: UserRole): Promise<DbUser> {
    const user = await this.getUserById(userId);
    if (!user) throw new Error('User not found');

    if (user.role !== null) {
      throw new Error('Role already assigned. Contact admin to change.');
    }

    const validRoles: UserRole[] = ['client', 'freelancer'];
    if (!validRoles.includes(role)) {
      throw new Error(`Invalid role: ${role}. Must be one of: ${validRoles.join(', ')}`);
    }

    user.role = role;
    user.updated_at = new Date();

    // Phase 1: prisma.user.update + Clerk publicMetadata 同步
    userStore.set(user.id, user);
    return user;
  }

  /**
   * 更新使用者檔案
   * 對應 BDD: US-AUTH-003 接案者新增作品集網址
   */
  async updateProfile(
    userId: string,
    data: UpdateProfileData
  ): Promise<DbUser> {
    const user = await this.getUserById(userId);
    if (!user) throw new Error('User not found');

    if (data.display_name !== undefined) user.display_name = data.display_name;
    if (data.bio !== undefined) user.bio = data.bio;
    if (data.avatar_url !== undefined) user.avatar_url = data.avatar_url;
    if (data.portfolio_url !== undefined) user.portfolio_url = data.portfolio_url;

    // LinkedIn / GitHub URL 更新不會自動切換 verified/linked 狀態
    // 需要通過 OAuth flow 才能改變
    if (data.linkedin_url !== undefined) user.linkedin_url = data.linkedin_url;
    if (data.github_url !== undefined) user.github_url = data.github_url;

    user.updated_at = new Date();

    // Phase 1: prisma.user.update({ where: { id: userId }, data });
    userStore.set(user.id, user);
    return user;
  }

  /**
   * 標記 LinkedIn 認證完成
   * 對應 BDD: US-AUTH-002 業主完成 LinkedIn 認證以解鎖交易功能
   */
  async markLinkedInVerified(
    userId: string,
    linkedinUrl: string
  ): Promise<DbUser> {
    const user = await this.getUserById(userId);
    if (!user) throw new Error('User not found');

    user.linkedin_verified = true;
    user.linkedin_url = linkedinUrl;
    user.updated_at = new Date();

    userStore.set(user.id, user);
    return user;
  }

  /**
   * 標記 GitHub 連結完成
   * 對應 BDD: US-AUTH-003 接案者連結 GitHub 帳號
   */
  async markGitHubLinked(
    userId: string,
    githubUrl: string
  ): Promise<DbUser> {
    const user = await this.getUserById(userId);
    if (!user) throw new Error('User not found');

    user.github_linked = true;
    user.github_url = githubUrl;
    user.updated_at = new Date();

    userStore.set(user.id, user);
    return user;
  }

  /**
   * 將 DbUser 轉為安全的公開格式 (移除敏感欄位)
   */
  toPublic(user: DbUser) {
    return {
      id: user.id,
      email: user.email,
      role: user.role,
      display_name: user.display_name,
      avatar_url: user.avatar_url,
      bio: user.bio,
      linkedin_url: user.linkedin_url,
      linkedin_verified: user.linkedin_verified,
      github_url: user.github_url,
      github_linked: user.github_linked,
      portfolio_url: user.portfolio_url,
      kyc_status: user.kyc_status,
      is_active: user.is_active,
      created_at: user.created_at.toISOString(),
      updated_at: user.updated_at.toISOString(),
    };
  }
}

export const userService = new UserService();
