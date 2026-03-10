import type { Database } from "@/integrations/supabase/types";

// Enums from database
export type KycStatus = Database["public"]["Enums"]["kyc_status"];
export type IdDocumentType = Database["public"]["Enums"]["id_document_type"];
export type ExperienceLevel = Database["public"]["Enums"]["experience_level"];
export type WorkAvailability = Database["public"]["Enums"]["work_availability"];
export type ProfileVisibility = Database["public"]["Enums"]["profile_visibility"];
export type ContactVisibility = Database["public"]["Enums"]["contact_visibility"];
export type FreelancerRole = Database["public"]["Enums"]["freelancer_role"];
export type RankTier = Database["public"]["Enums"]["rank_tier"];

// Extended Profile type
export interface ExtendedProfile {
  id: string;
  user_id: string;
  email: string;
  display_name: string | null;
  avatar_url: string | null;
  bio: string | null;
  phone: string | null;
  role: "client" | "freelancer" | "hybrid";
  location: string | null;
  experience_level: ExperienceLevel | null;
  timezone: string | null;
  hours_per_week: number | null;
  created_at: string;
  updated_at: string;
}

// KYC Verification
export interface KycVerification {
  id: string;
  user_id: string;
  document_type: IdDocumentType;
  document_front_url: string | null;
  document_back_url: string | null;
  selfie_url: string | null;
  status: KycStatus;
  rejection_reason: string | null;
  submitted_at: string | null;
  reviewed_at: string | null;
  created_at: string;
  updated_at: string;
}

// Portfolio Item
export interface PortfolioItem {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  thumbnail_url: string | null;
  project_url: string | null;
  technologies: string[];
  start_date: string | null;
  end_date: string | null;
  order_index: number;
  created_at: string;
  updated_at: string;
}

// User Skill
export interface UserSkill {
  id: string;
  user_id: string;
  category: "language" | "framework" | "domain" | "professional_role";
  skill_name: string;
  created_at: string;
  skill_id: string;
}

// Service Settings
export interface ServiceSettings {
  id: string;
  user_id: string;
  availability: WorkAvailability;
  hourly_rate_min: number | null;
  hourly_rate_max: number | null;
  project_budget_min: number | null;
  experience_level: ExperienceLevel | null;
  accept_fixed_price: boolean;
  accept_hourly: boolean;
  accept_long_term: boolean;
  hours_per_week: string;
  created_at: string;
  updated_at: string;
}

// Privacy Settings
export interface PrivacySettings {
  id: string;
  user_id: string;
  profile_visibility: ProfileVisibility;
  contact_visibility: ContactVisibility;
  allow_search_indexing: boolean;
  show_in_leaderboard: boolean;
  show_in_talent_pool: boolean;
  created_at: string;
  updated_at: string;
}

// Security Settings
export interface SecuritySettings {
  id: string;
  user_id: string;
  two_factor_enabled: boolean;
  two_factor_method: string | null;
  created_at: string;
  updated_at: string;
}

// Login Session
export interface LoginSession {
  id: string;
  user_id: string;
  device_info: string | null;
  browser_info: string | null;
  ip_address: string | null;
  location: string | null;
  is_current: boolean;
  last_active_at: string;
  created_at: string;
}

// Rank History
export interface RankHistory {
  id: string;
  user_id: string;
  rank_tier: RankTier;
  rating_points: number;
  global_rank: number | null;
  role_rank: number | null;
  recorded_at: string;
}

// User Stats (computed)
export interface UserStats {
  rank_tier: RankTier;
  rating_points: number;
  global_rank: number | null;
  role_rank: number | null;
  on_time_rate: number;
  first_pass_rate: number;
  completed_projects: number;
  average_rating: number;
  total_reviews: number;
  rank_progress: number; // percentage to next tier
  points_to_next_tier: number;
}

// Project history item for stats
export interface ProjectHistoryItem {
  id: string;
  title: string;
  amount: number;
  status: "in_progress" | "completed";
  completed_at: string | null;
  on_time: boolean | null;
  first_pass: boolean | null;
  rating: number | null;
  current_milestone: string | null;
}

// Labels
export const experienceLevelLabels: Record<ExperienceLevel, string> = {
  less_than_1: "未滿 1 年",
  "1_to_3": "1-3 年",
  "3_to_5": "3-5 年",
  over_5: "5 年以上",
};

export const workAvailabilityLabels: Record<WorkAvailability, string> = {
  available: "目前可接案",
  busy: "忙碌中（暫停接案）",
  unavailable: "暫不開放",
};

export const profileVisibilityLabels: Record<ProfileVisibility, string> = {
  public: "公開（所有人可見）",
  members_only: "僅限會員",
  clients_only: "僅限成交對象",
};

export const contactVisibilityLabels: Record<ContactVisibility, string> = {
  clients_only: "僅限成交案主/接案者",
  on_share: "僅限我主動分享",
};

export const kycStatusLabels: Record<KycStatus, string> = {
  pending: "待驗證",
  submitted: "審核中",
  approved: "已驗證",
  rejected: "驗證失敗",
};

export const idDocumentTypeLabels: Record<IdDocumentType, string> = {
  national_id: "身分證",
  passport: "護照",
  resident_cert: "居留證",
};

export const freelancerRoleLabels: Record<FreelancerRole, string> = {
  frontend: "前端工程師",
  backend: "後端工程師",
  fullstack: "全端工程師",
  ui_ux: "UI/UX 設計師",
  pm: "專案經理",
  devops: "DevOps 工程師",
  qa: "QA 工程師",
};

export const rankTierLabels: Record<RankTier, string> = {
  iron: "鐵牌",
  bronze: "銅牌",
  silver: "銀牌",
  gold: "金牌",
  platinum: "白金",
  diamond: "鑽石",
  master: "大師",
  grandmaster: "菁英",
};

export const rankTierEmojis: Record<RankTier, string> = {
  iron: "🔩",
  bronze: "🥉",
  silver: "🥈",
  gold: "🥇",
  platinum: "✨",
  diamond: "💎",
  master: "👑",
  grandmaster: "🏆",
};

// Rank tier thresholds
export const rankTierThresholds: Record<RankTier, number> = {
  iron: 0,
  bronze: 500,
  silver: 1000,
  gold: 1500,
  platinum: 2500,
  diamond: 3500,
  master: 4500,
  grandmaster: 5500,
};

export function getNextRankTier(current: RankTier): RankTier | null {
  const order: RankTier[] = ["iron", "bronze", "silver", "gold", "platinum", "diamond", "master", "grandmaster"];
  const currentIndex = order.indexOf(current);
  if (currentIndex === -1 || currentIndex === order.length - 1) return null;
  return order[currentIndex + 1];
}

export function calculateRankProgress(tier: RankTier, points: number): number {
  const nextTier = getNextRankTier(tier);
  if (!nextTier) return 100;
  const currentThreshold = rankTierThresholds[tier];
  const nextThreshold = rankTierThresholds[nextTier];
  const range = nextThreshold - currentThreshold;
  const progress = points - currentThreshold;
  return Math.min(100, Math.max(0, Math.round((progress / range) * 100)));
}

export function calculatePointsToNextTier(tier: RankTier, points: number): number {
  const nextTier = getNextRankTier(tier);
  if (!nextTier) return 0;
  return Math.max(0, rankTierThresholds[nextTier] - points);
}
