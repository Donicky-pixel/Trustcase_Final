import { Database } from "@/integrations/supabase/types";

// Enums from database
export type LobbyRoomStatus = Database["public"]["Enums"]["lobby_room_status"];
export type LobbyApplicationStatus = Database["public"]["Enums"]["lobby_application_status"];
export type FreelancerRole = Database["public"]["Enums"]["freelancer_role"];
export type RankTier = Database["public"]["Enums"]["rank_tier"];

// Display labels
export const lobbyRoomStatusLabels: Record<LobbyRoomStatus, string> = {
  recruiting: "招募中",
  almost_full: "即將滿員",
  full: "已滿員",
  bidding: "投標中",
  closed: "已關閉",
};

export const lobbyApplicationStatusLabels: Record<LobbyApplicationStatus, string> = {
  pending: "待審核",
  accepted: "已接受",
  rejected: "已拒絕",
  withdrawn: "已撤回",
};

export const freelancerRoleLabels: Record<FreelancerRole, string> = {
  frontend: "Frontend",
  backend: "Backend",
  fullstack: "Fullstack",
  ui_ux: "UI/UX",
  pm: "PM",
  devops: "DevOps",
  qa: "QA",
};

export const freelancerRoleIcons: Record<FreelancerRole, string> = {
  frontend: "</>",
  backend: "{}",
  fullstack: "⚡",
  ui_ux: "🎨",
  pm: "📋",
  devops: "⚙️",
  qa: "🔍",
};

export const freelancerRoleColors: Record<FreelancerRole, string> = {
  frontend: "text-blue-600 bg-blue-50 border-blue-200",
  backend: "text-green-600 bg-green-50 border-green-200",
  fullstack: "text-purple-600 bg-purple-50 border-purple-200",
  ui_ux: "text-violet-600 bg-violet-50 border-violet-200",
  pm: "text-orange-600 bg-orange-50 border-orange-200",
  devops: "text-gray-600 bg-gray-50 border-gray-200",
  qa: "text-red-600 bg-red-50 border-red-200",
};

export const rankTierLabels: Record<RankTier, string> = {
  iron: "鐵牌",
  bronze: "銅牌",
  silver: "銀牌",
  gold: "金牌",
  platinum: "白金",
  diamond: "鑽石",
  master: "大師",
  grandmaster: "宗師",
};

export const rankTierColors: Record<RankTier, string> = {
  iron: "text-gray-500",
  bronze: "text-amber-700",
  silver: "text-gray-400",
  gold: "text-yellow-500",
  platinum: "text-cyan-500",
  diamond: "text-blue-400",
  master: "text-purple-500",
  grandmaster: "text-red-500",
};

export const rankTierEmoji: Record<RankTier, string> = {
  iron: "⬛",
  bronze: "🥉",
  silver: "🥈",
  gold: "🥇",
  platinum: "💜",
  diamond: "💎",
  master: "👑",
  grandmaster: "🏆",
};

// Composite types for UI
export interface LobbyRoomRole {
  id: string;
  room_id: string;
  role: FreelancerRole;
  headcount: number;
  min_rank_tier: RankTier;
  min_on_time_rate: number;
  profit_share_percentage: number;
  // Computed fields
  filled_count?: number;
  members?: LobbyRoomMember[];
}

export interface LobbyRoomMember {
  id: string;
  room_id: string;
  user_id: string;
  role: FreelancerRole;
  is_ready: boolean;
  joined_at: string;
  // Joined from profiles
  profile?: {
    display_name: string;
    avatar_url: string | null;
  };
  // Joined from freelancer_profiles
  freelancer_profile?: {
    rank_tier: RankTier;
    on_time_rate: number;
  };
}

export interface LobbyRoom {
  id: string;
  name: string;
  description: string | null;
  target_project_id: string | null;
  owner_id: string;
  status: LobbyRoomStatus;
  visibility: "public" | "invite_only";
  min_rank_tier: RankTier;
  min_on_time_rate: number;
  min_first_pass_rate: number;
  created_at: string;
  updated_at: string;
  // Joined data
  owner_profile?: {
    display_name: string;
    avatar_url: string | null;
  };
  owner_freelancer_profile?: {
    rank_tier: RankTier;
    on_time_rate: number;
    completed_projects: number;
  };
  target_project?: {
    id: string;
    title: string;
    budget_min: number | null;
    budget_max: number | null;
    duration_weeks: number | null;
    client_name?: string;
  };
  roles?: LobbyRoomRole[];
  members?: LobbyRoomMember[];
  total_slots?: number;
  filled_slots?: number;
}

export interface LobbyApplication {
  id: string;
  room_id: string;
  applicant_id: string;
  target_role: FreelancerRole;
  introduction: string;
  portfolio_links: string[];
  status: LobbyApplicationStatus;
  reviewed_at: string | null;
  reviewed_by: string | null;
  created_at: string;
  // Joined data
  applicant_profile?: {
    display_name: string;
    avatar_url: string | null;
  };
  applicant_freelancer_profile?: {
    rank_tier: RankTier;
    on_time_rate: number;
    first_pass_rate: number;
    completed_projects: number;
  };
}

// Filter options
export const projectCategoryOptions = [
  { value: "web_development", label: "網站開發" },
  { value: "app_development", label: "APP開發" },
  { value: "ui_ux", label: "UI/UX" },
  { value: "backend_api", label: "後端API" },
  { value: "database", label: "資料庫" },
  { value: "devops", label: "DevOps" },
  { value: "other", label: "其他" },
];

export const roleFilterOptions = [
  { value: "frontend", label: "Frontend" },
  { value: "backend", label: "Backend" },
  { value: "fullstack", label: "Fullstack" },
  { value: "ui_ux", label: "UI/UX" },
  { value: "pm", label: "PM" },
  { value: "qa", label: "QA" },
  { value: "devops", label: "DevOps" },
];

export const rankThresholdOptions = [
  { value: "iron", label: "無門檻" },
  { value: "bronze", label: "Bronze+" },
  { value: "silver", label: "Silver+" },
  { value: "gold", label: "Gold+" },
  { value: "platinum", label: "Platinum+" },
  { value: "diamond", label: "Diamond+" },
];

export const roomStatusFilterOptions = [
  { value: "all", label: "全部" },
  { value: "recruiting", label: "招募中" },
  { value: "almost_full", label: "即將滿員" },
];

export const sortOptions = [
  { value: "newest", label: "最新建立" },
  { value: "profit_high", label: "分潤最高" },
  { value: "almost_full", label: "即將滿員" },
  { value: "budget_high", label: "預算高到低" },
];
