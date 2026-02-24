// ============================================================
// TrustCase - Auth Server Actions
// 對應文件: TrustCase_Project_Structure.md §5.3 Feature Module
// 對應 BDD:  epic_auth.feature (US-AUTH-001~003)
// 對應 WBS:  4.2.3 角色選擇流程, 4.2.4 個人檔案頁面
//
// Server Actions 供 React 元件直接呼叫，免去手動 fetch API
// 'use server' directive 讓 Next.js 在伺服器端執行
// ============================================================

'use server';

import { authService } from '@/services/auth.service';
import { userService } from '@/services/user.service';
import type { AuthContext, UserRole } from '@/lib/auth';

// ── Types ───────────────────────────────────────────────────

export interface ActionResult<T = unknown> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
  };
}

type UserPublic = ReturnType<typeof userService.toPublic>;

// ── Helpers ─────────────────────────────────────────────────

/**
 * Phase 0: 從 Server Action context 取得 AuthContext
 *
 * Phase 1: 替換為 Clerk 的 auth() helper:
 *   import { auth } from '@clerk/nextjs/server';
 *   const { userId, sessionClaims } = await auth();
 */
async function getAuthContext(): Promise<AuthContext> {
  // Phase 1: 使用 Clerk auth() 取得 session
  // const { userId, sessionClaims } = await auth();
  // if (!userId) throw new Error('Not authenticated');
  // return {
  //   userId: sessionClaims.metadata.db_user_id,
  //   clerkId: userId,
  //   role: sessionClaims.metadata.role,
  //   ...
  // };

  // Phase 0: placeholder — 在實際 Clerk 整合前無法從 Server Action 取得 auth
  throw new Error(
    'Server Actions require Clerk SDK integration. Use API routes for Phase 0.'
  );
}

// ── Actions ─────────────────────────────────────────────────

/**
 * 選擇角色 (Onboarding)
 * 對應 BDD: US-AUTH-001 我應被導向至角色選擇頁面
 *
 * @example
 * // In React component:
 * const result = await selectRole('client');
 * if (result.success) router.push('/dashboard');
 */
export async function selectRole(
  role: 'client' | 'freelancer'
): Promise<ActionResult<UserPublic>> {
  try {
    const auth = await getAuthContext();
    const user = await authService.selectRole(auth, { role });
    return { success: true, data: user };
  } catch (err) {
    return {
      success: false,
      error: {
        code: (err as any)?.code || 'unknown',
        message: (err as Error).message,
      },
    };
  }
}

/**
 * 更新個人檔案
 * 對應 BDD: US-AUTH-003 接案者新增作品集網址
 */
export async function updateProfile(data: {
  display_name?: string;
  bio?: string;
  portfolio_url?: string;
}): Promise<ActionResult<UserPublic>> {
  try {
    const auth = await getAuthContext();
    const user = await authService.updateProfile(auth, data);
    return { success: true, data: user };
  } catch (err) {
    return {
      success: false,
      error: {
        code: (err as any)?.code || 'unknown',
        message: (err as Error).message,
      },
    };
  }
}

/**
 * 取得目前使用者資料
 */
export async function getMe(): Promise<ActionResult<UserPublic>> {
  try {
    const auth = await getAuthContext();
    const user = await authService.getMe(auth);
    return { success: true, data: user };
  } catch (err) {
    return {
      success: false,
      error: {
        code: (err as any)?.code || 'unknown',
        message: (err as Error).message,
      },
    };
  }
}

/**
 * 完成 LinkedIn 認證 (業主)
 * 對應 BDD: US-AUTH-002 業主完成 LinkedIn 認證以解鎖交易功能
 */
export async function verifyLinkedIn(
  linkedinUrl: string
): Promise<ActionResult<UserPublic>> {
  try {
    const auth = await getAuthContext();
    const result = await authService.completeLinkedInVerification(
      auth,
      linkedinUrl
    );
    return { success: true, data: result.user };
  } catch (err) {
    return {
      success: false,
      error: {
        code: (err as any)?.code || 'unknown',
        message: (err as Error).message,
      },
    };
  }
}

/**
 * 完成 GitHub 連結 (接案者)
 * 對應 BDD: US-AUTH-003 接案者連結 GitHub 帳號
 */
export async function verifyGitHub(
  githubUrl: string
): Promise<ActionResult<UserPublic>> {
  try {
    const auth = await getAuthContext();
    const result = await authService.completeGitHubLink(auth, githubUrl);
    return { success: true, data: result.user };
  } catch (err) {
    return {
      success: false,
      error: {
        code: (err as any)?.code || 'unknown',
        message: (err as Error).message,
      },
    };
  }
}
