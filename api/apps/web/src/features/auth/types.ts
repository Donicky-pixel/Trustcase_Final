// ============================================================
// TrustCase - Auth Feature Types
// Frontend-specific types for auth components and hooks
// ============================================================

export type { UserRole } from '@/lib/auth';

/** Onboarding 步驟 */
export type OnboardingStep =
  | 'role_selection'   // 選擇角色
  | 'profile_setup'    // 填寫基本資料
  | 'verification'     // LinkedIn/GitHub 認證
  | 'complete';        // 完成

/** 認證狀態 (前端 UI 用) */
export interface AuthStatus {
  isAuthenticated: boolean;
  isLoading: boolean;
  hasRole: boolean;
  isLinkedInVerified: boolean;
  isGitHubLinked: boolean;
  needsOnboarding: boolean;
}

/** 角色選項 (前端 UI 用) */
export interface RoleOption {
  value: 'client' | 'freelancer';
  label: string;
  description: string;
  icon: string;
  features: string[];
}

export const ROLE_OPTIONS: RoleOption[] = [
  {
    value: 'client',
    label: '業主 (Client)',
    description: '我要發布專案、尋找接案者',
    icon: 'briefcase',
    features: [
      '發布專案需求',
      'AI 自動生成規格書',
      '里程碑制託管付款',
      '紅綠燈驗收機制',
    ],
  },
  {
    value: 'freelancer',
    label: '接案者 (Freelancer)',
    description: '我要接案、提交交付物',
    icon: 'code',
    features: [
      '瀏覽可投標專案',
      '提交報價與交付物',
      '安全收款機制',
      '作品集展示',
    ],
  },
];
