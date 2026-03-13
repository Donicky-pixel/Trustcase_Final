// src/types/projects.ts
import type { Database } from "@/integrations/supabase/types";

/** 
 * 從 Supabase Database Types 直接映射的基礎 Enum 類型 
 */
export type ProjectCategory = Database["public"]["Enums"]["project_category"];
export type ProjectStatus = Database["public"]["Enums"]["project_status"];
export type ProjectType = Database["public"]["Enums"]["project_type"];
export type BudgetRange = Database["public"]["Enums"]["budget_range"];
export type FreelancerRole = Database["public"]["Enums"]["freelancer_role"];
export type RankTier = Database["public"]["Enums"]["rank_tier"];

/** 
 * 前端自定義狀態類型 
 */
// 採用新版 BidStatus，增加 submitted 與 viewed 以利流程追蹤
export type BidStatus = "pending" | "submitted" | "viewed" | "shortlisted" | "accepted" | "rejected" | "withdrawn";
export type MilestoneStatus = "pending" | "funded" | "in_progress" | "submitted" | "revision_requested" | "accepted" | "released" | "disputed" | "cancelled";
export type DeliveryStatus = "pending" | "submitted" | "approved" | "rejected";
export type ChangeRequestStatus = "pending" | "approved" | "rejected";
export type DisputeStatus = "open" | "under_review" | "resolved" | "escalated";
export type ProjectDifficulty = "easy" | "medium" | "hard" | "complex";

/**
 * 顯示標籤 (Display Labels) - 供 UI 渲染使用
 */
export const projectCategoryLabels: Record<ProjectCategory, string> = {
  web_development: "網站開發",
  app_development: "APP開發",
  ui_ux: "UI/UX 設計",
  backend_api: "後端 API",
  database: "資料庫",
  devops: "DevOps",
  ai_ml: "AI/ML",
  other: "其他",
};

export const projectStatusLabels: Record<ProjectStatus, string> = {
  draft: "草稿",
  matching: "配對中",
  negotiating: "談判中",
  in_progress: "進行中",
  active: "進行中",
  pending_completion: "結案確認中",
  completed: "已結案",
  cancelled: "已取消",
};

export const projectTypeLabels: Record<ProjectType, string> = {
  solo: "Solo",
  team: "Team",
};

export const budgetRangeLabels: Record<BudgetRange, string> = {
  under_10k: "< 1萬",
  range_10k_30k: "1-3萬",
  range_30k_100k: "3-10萬",
  range_100k_300k: "10-30萬",
  over_300k: "> 30萬",
};

export const bidStatusLabels: Record<BidStatus, string> = {
  pending: "待審核",
  submitted: "已提交",
  viewed: "業主已讀",
  shortlisted: "入選",
  accepted: "已接受",
  rejected: "已拒絕",
  withdrawn: "已撤回",
};

// 解決 Milestones.tsx 紅字
export const milestoneStatusLabels: Record<MilestoneStatus, string> = {
  pending: "待開始",
  funded: "已託管",
  in_progress: "進行中",
  submitted: "已提交",
  revision_requested: "需修改",
  accepted: "已驗收",
  released: "已放款",
  disputed: "爭議中",
  cancelled: "已取消",
};

export const difficultyLabels: Record<ProjectDifficulty, string> = {
  easy: "簡單",
  medium: "中等",
  hard: "困難",
  complex: "複雜",
};

// 解決 RoomSidebar.tsx 紅字
export const freelancerRoleLabels: Record<FreelancerRole, string> = {
  frontend: "前端工程師",
  backend: "後端工程師",
  fullstack: "全端工程師",
  ui_ux: "UI/UX 設計師",
  pm: "專案經理",
  devops: "DevOps 工程師",
  qa: "QA 工程師",
};

/**
 * 主要資料模型 (Data Models)
 */

export interface Project {
  id: string;
  title: string;
  description: string;
  category: ProjectCategory;
  project_type: ProjectType;
  status: ProjectStatus;
  client_id: string;
  budget_min: number | null;
  budget_max: number | null;
  budget_range: BudgetRange | null; // 必填，以解決 Detail.tsx 邏輯判斷
  duration_weeks: number | null;
  deadline_at: string | null;
  skills: string[] | null;
  is_anonymous: boolean;
  freelancer_id?: string | null;
  total_amount?: number | null;
  escrowed_amount?: number | null;
  released_amount?: number | null;
  is_ai_generated?: boolean;
  difficulty?: ProjectDifficulty;
  created_at: string;
  updated_at: string;
  // Join 關聯資料
  client?: {
    display_name: string | null;
    avatar_url: string | null;
  };
  freelancer?: {
    display_name: string | null;
    avatar_url: string | null;
  };
  bid_count?: number;
  is_favorited?: boolean;
}

export interface Bid {
  id: string;
  project_id: string;
  freelancer_id: string;
  proposed_amount: number;
  proposed_duration_weeks: number;
  proposal_summary: string;
  portfolio_links: string[] | null;
  status: BidStatus;
  viewed_at: string | null;
  created_at: string;
  updated_at: string;
  // Join 關聯資料 (解決 Mine.tsx 紅字)
  freelancer?: {
    display_name: string | null;
    avatar_url: string | null;
    rank_tier?: RankTier;
    on_time_rate?: number;
    completed_projects?: number;
  };
  project?: Partial<Project>;
}

export interface Milestone {
  id: string;
  project_id: string;
  title: string;
  description: string | null;
  percentage: number;
  amount: number;
  estimated_days: number | null;
  order_index: number;
  status: MilestoneStatus;
  deadline_at: string | null;
  delivered_at: string | null;
  approved_at: string | null;
  paid_at: string | null;
  created_at: string;
  updated_at: string;
  // 交付物附件
  deliverables?: {
    id: string;
    name: string;
    url: string;
    size: string;
  }[];
  // 交付標準描述（建立時使用，存入 DB checklist）
  deliverable_items?: string[];
}

export interface AcceptanceCriteria {
  id: string;
  project_id: string;
  description: string;
  is_ai_generated: boolean;
  order_index: number;
  created_at: string;
}

export interface ProjectTeamRole {
  id: string;
  project_id: string;
  role: FreelancerRole;
  headcount: number;
  min_rank_tier: RankTier;
  min_on_time_rate: number;
  created_at: string;
}

export interface ProjectQA {
  id: string;
  project_id: string;
  asked_by: string;
  question: string;
  answer: string | null;
  answered_by: string | null;
  answered_at: string | null;
  created_at: string;
}

/**
 * 表單與過濾器相關類型
 */

// 專案創建精靈表單資料結構 (Wizard Form Data)
export interface CreateProjectFormData {
  // Step 1: 基本資訊
  title: string;
  category: ProjectCategory;
  description: string;
  budget_min: number | null;
  budget_max: number | null;
  is_open_pricing: boolean;
  duration_weeks: number;
  skills: string[];
  difficulty: ProjectDifficulty;

  // Step 2: 驗收標準
  acceptance_criteria: string[];

  // Step 3: 招募類型與團隊設定
  project_type: ProjectType;
  team_roles: Omit<ProjectTeamRole, "id" | "project_id" | "created_at">[];

  // Step 4: 里程碑規劃
  milestones: Omit<Milestone, "id" | "project_id" | "status" | "created_at" | "updated_at" | "delivered_at" | "approved_at" | "paid_at">[];

  // Step 5: 託管確認
  escrow_confirmed: boolean;

  // Step 6: POC 要求 (選填)
  has_poc: boolean;
  poc_description?: string;
}

// 專案列表過濾器
export interface ProjectFilters {
  category?: ProjectCategory;
  budget_range?: BudgetRange;
  skills?: string[];
  project_type?: ProjectType;
  deadline_days?: number;
  sort_by?: "recommended" | "newest" | "budget_high" | "deadline_soon";
  search?: string;
}