// Project Types for TrustCase
import type { Database } from "@/integrations/supabase/types";

export type ProjectCategory = Database["public"]["Enums"]["project_category"];
export type ProjectStatus = Database["public"]["Enums"]["project_status"];
export type ProjectType = Database["public"]["Enums"]["project_type"];
export type BudgetRange = Database["public"]["Enums"]["budget_range"];
export type FreelancerRole = Database["public"]["Enums"]["freelancer_role"];
export type RankTier = Database["public"]["Enums"]["rank_tier"];

// Custom types for bid status, milestone status, etc.
export type BidStatus = "pending" | "shortlisted" | "accepted" | "rejected" | "withdrawn";
export type MilestoneStatus = "pending" | "in_progress" | "delivered" | "revision_requested" | "approved" | "paid";
export type DeliveryStatus = "pending" | "submitted" | "approved" | "rejected";
export type ChangeRequestStatus = "pending" | "approved" | "rejected";
export type DisputeStatus = "open" | "under_review" | "resolved" | "escalated";
export type ProjectDifficulty = "easy" | "medium" | "hard" | "complex";

// Display mappings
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
  in_progress: "進行中",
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
  shortlisted: "入選",
  accepted: "已接受",
  rejected: "已拒絕",
  withdrawn: "已撤回",
};

export const milestoneStatusLabels: Record<MilestoneStatus, string> = {
  pending: "待開始",
  in_progress: "進行中",
  delivered: "已交付",
  revision_requested: "需修改",
  approved: "已驗收",
  paid: "已放款",
};

export const difficultyLabels: Record<ProjectDifficulty, string> = {
  easy: "簡單",
  medium: "中等",
  hard: "困難",
  complex: "複雜",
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

// Full interfaces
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
  budget_range: BudgetRange | null;
  duration_weeks: number | null;
  deadline_at: string | null;
  skills: string[] | null;
  is_anonymous: boolean;
  difficulty?: ProjectDifficulty;
  created_at: string;
  updated_at: string;
  // Joined data
  client?: {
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
  // Joined data
  freelancer?: {
    display_name: string | null;
    avatar_url: string | null;
    rank_tier?: RankTier;
    on_time_rate?: number;
    completed_projects?: number;
  };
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

// Wizard form data
export interface CreateProjectFormData {
  // Step 1: Basic Info
  title: string;
  category: ProjectCategory;
  description: string;
  budget_min: number | null;
  budget_max: number | null;
  is_open_pricing: boolean;
  duration_weeks: number;
  skills: string[];
  difficulty: ProjectDifficulty;
  
  // Step 2: Acceptance Criteria
  acceptance_criteria: string[];
  
  // Step 3: Type Settings
  project_type: ProjectType;
  team_roles: Omit<ProjectTeamRole, "id" | "project_id" | "created_at">[];
  
  // Step 4: Milestones
  milestones: Omit<Milestone, "id" | "project_id" | "status" | "created_at" | "updated_at" | "delivered_at" | "approved_at" | "paid_at">[];
  
  // Step 5: Escrow
  escrow_confirmed: boolean;
  
  // Step 6: POC (optional)
  has_poc: boolean;
  poc_description?: string;
}

// Filter options
export interface ProjectFilters {
  category?: ProjectCategory;
  budget_range?: BudgetRange;
  skills?: string[];
  project_type?: ProjectType;
  deadline_days?: number;
  sort_by?: "recommended" | "newest" | "budget_high" | "deadline_soon";
  search?: string;
}
