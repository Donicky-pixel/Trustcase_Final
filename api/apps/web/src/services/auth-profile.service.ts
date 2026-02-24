// ============================================================
// TrustCase - Auth Service
// 對應文件: TrustCase_Architecture.md §3.3 Auth Service
// 對應 BDD:  epic_auth.feature
// 對應 WBS:  4.1~4.3
// ============================================================

import type { AuthContext, UserRole } from '@/lib/auth';
import { userService, type DbUser, type ClerkUserPayload } from './user.service';
import {
  AuthenticationError,
  ForbiddenError,
  NotFoundError,
  StateConflictError,
  ValidationError,
} from '@/lib/errors';

// ── Types ───────────────────────────────────────────────────

export interface SelectRoleRequest {
  role: 'client' | 'freelancer';
}

export interface UpdateProfileRequest {
  display_name?: string;
  bio?: string;
  portfolio_url?: string;
}

export interface OAuthVerificationResult {
  provider: 'linkedin' | 'github';
  verified: boolean;
  url: string;
  user: ReturnType<typeof userService.toPublic>;
}

// ── Service Implementation ──────────────────────────────────

class AuthService {
  // ── Session & User Resolution ────────────────────────────

  /**
   * 根據 AuthContext 取得完整使用者資料
   * 每個需要完整 User 物件的 handler 都應呼叫此方法
   */
  async resolveUser(auth: AuthContext): Promise<DbUser> {
    let user = await userService.getUserById(auth.userId);

    // Fallback: 如果 userId 是 Clerk ID (尚未同步的情況)
    if (!user) {
      user = await userService.getUserByClerkId(auth.clerkId);
    }

    if (!user || !user.is_active) {
      throw new AuthenticationError('User account not found or deactivated');
    }

    return user;
  }

  // ── Webhook Handlers ─────────────────────────────────────

  /**
   * 處理 Clerk user.created webhook
   * 對應 API Spec §9.2: user.created → 建立本地使用者記錄
   */
  async handleUserCreated(payload: ClerkUserPayload): Promise<DbUser> {
    return userService.createFromClerk(payload);
  }

  /**
   * 處理 Clerk user.updated webhook
   * 對應 API Spec §9.2: user.updated → 同步使用者資料
   */
  async handleUserUpdated(payload: ClerkUserPayload): Promise<DbUser | null> {
    return userService.syncFromClerk(payload);
  }

  /**
   * 處理 Clerk user.deleted webhook
   * 對應 API Spec §9.2: user.deleted → 軟刪除使用者
   */
  async handleUserDeleted(clerkId: string): Promise<boolean> {
    return userService.softDelete(clerkId);
  }

  // ── Role Selection ───────────────────────────────────────

  /**
   * 首次角色選擇 (Onboarding)
   * 對應 BDD: US-AUTH-001 我應被導向至角色選擇頁面
   *
   * 契約式設計:
   * 前置條件: user.role 為 null
   * 後置條件: user.role 設定為 client 或 freelancer
   * 不變性: 角色一旦設定不可由使用者自行更改
   */
  async selectRole(
    auth: AuthContext,
    data: SelectRoleRequest
  ): Promise<ReturnType<typeof userService.toPublic>> {
    // 驗證角色值
    const validRoles: UserRole[] = ['client', 'freelancer'];
    if (!validRoles.includes(data.role)) {
      throw new ValidationError(
        `Invalid role. Must be one of: ${validRoles.join(', ')}`,
        'role'
      );
    }

    const user = await this.resolveUser(auth);

    if (user.role !== null) {
      throw new StateConflictError(
        'Role already assigned. Contact support to change your role.'
      );
    }

    const updated = await userService.setRole(user.id, data.role);

    // Phase 1: 同步 role 到 Clerk publicMetadata
    // await clerkClient.users.updateUser(auth.clerkId, {
    //   publicMetadata: { ...existingMeta, role: data.role, db_user_id: user.id }
    // });

    return userService.toPublic(updated);
  }

  // ── Profile Management ───────────────────────────────────

  /**
   * 取得目前使用者公開資料
   * 對應 API: GET /auth/me
   */
  async getMe(
    auth: AuthContext
  ): Promise<ReturnType<typeof userService.toPublic>> {
    const user = await this.resolveUser(auth);
    return userService.toPublic(user);
  }

  /**
   * 更新使用者檔案
   * 對應 BDD: US-AUTH-003 接案者新增作品集網址
   */
  async updateProfile(
    auth: AuthContext,
    data: UpdateProfileRequest
  ): Promise<ReturnType<typeof userService.toPublic>> {
    const user = await this.resolveUser(auth);

    // 驗證 portfolio_url 格式
    if (data.portfolio_url !== undefined && data.portfolio_url !== '') {
      if (!isValidUrl(data.portfolio_url)) {
        throw new ValidationError(
          'Please enter a valid URL format',
          'portfolio_url'
        );
      }
    }

    // display_name 長度限制
    if (data.display_name !== undefined) {
      if (data.display_name.length < 1 || data.display_name.length > 100) {
        throw new ValidationError(
          'Display name must be between 1 and 100 characters',
          'display_name'
        );
      }
    }

    const updated = await userService.updateProfile(user.id, data);
    return userService.toPublic(updated);
  }

  // ── OAuth Verification Flows ─────────────────────────────

  /**
   * 完成 LinkedIn 認證
   * 對應 BDD: US-AUTH-002 業主完成 LinkedIn 認證以解鎖交易功能
   *
   * 此方法在 Clerk OAuth callback 成功後由 webhook 或 client 呼叫
   * 前置條件: 使用者為 client 角色
   * 後置條件: linkedin_verified = true, 顯示認證徽章, 解鎖交易功能
   */
  async completeLinkedInVerification(
    auth: AuthContext,
    linkedinUrl: string
  ): Promise<OAuthVerificationResult> {
    const user = await this.resolveUser(auth);

    if (user.role !== 'client' && user.role !== 'admin') {
      throw new ForbiddenError(
        'LinkedIn verification is for client accounts'
      );
    }

    if (user.linkedin_verified) {
      throw new StateConflictError('LinkedIn already verified');
    }

    if (!linkedinUrl || !isValidUrl(linkedinUrl)) {
      throw new ValidationError('Invalid LinkedIn URL', 'linkedin_url');
    }

    const updated = await userService.markLinkedInVerified(
      user.id,
      linkedinUrl
    );

    // Phase 1: 同步到 Clerk publicMetadata
    // await clerkClient.users.updateUser(auth.clerkId, {
    //   publicMetadata: { ...meta, linkedin_verified: true }
    // });

    // Phase 1: 觸發 AuditService.logEvent('linkedin_verified')

    return {
      provider: 'linkedin',
      verified: true,
      url: linkedinUrl,
      user: userService.toPublic(updated),
    };
  }

  /**
   * 完成 GitHub 連結
   * 對應 BDD: US-AUTH-003 接案者連結 GitHub 帳號
   *
   * 前置條件: 使用者為 freelancer 角色
   * 後置條件: github_linked = true, 顯示 GitHub 已連結徽章
   */
  async completeGitHubLink(
    auth: AuthContext,
    githubUrl: string
  ): Promise<OAuthVerificationResult> {
    const user = await this.resolveUser(auth);

    if (user.role !== 'freelancer' && user.role !== 'admin') {
      throw new ForbiddenError(
        'GitHub linking is for freelancer accounts'
      );
    }

    if (user.github_linked) {
      throw new StateConflictError('GitHub already linked');
    }

    if (!githubUrl || !isValidUrl(githubUrl)) {
      throw new ValidationError('Invalid GitHub URL', 'github_url');
    }

    const updated = await userService.markGitHubLinked(user.id, githubUrl);

    return {
      provider: 'github',
      verified: true,
      url: githubUrl,
      user: userService.toPublic(updated),
    };
  }

  // ── Admin Operations ─────────────────────────────────────

  /**
   * 管理員變更使用者角色
   */
  async adminChangeRole(
    adminAuth: AuthContext,
    targetUserId: string,
    newRole: UserRole
  ): Promise<ReturnType<typeof userService.toPublic>> {
    if (adminAuth.role !== 'admin') {
      throw new ForbiddenError('Admin access required');
    }

    const target = await userService.getUserById(targetUserId);
    if (!target) throw new NotFoundError('User');

    // 直接更新 (admin 不受 "角色已設定" 限制)
    target.role = newRole;
    target.updated_at = new Date();

    return userService.toPublic(target);
  }
}

// ── Helpers ─────────────────────────────────────────────────

function isValidUrl(str: string): boolean {
  try {
    const url = new URL(str);
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return false;
  }
}

export const authService = new AuthService();
