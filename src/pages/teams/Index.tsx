import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Plus, Users } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TeamCard } from "@/components/lobby/TeamCard";
import { RoomCardSkeleton } from "@/components/lobby/RoomCardSkeleton";
import {
  LobbyRoom,
  LobbyRoomMember,
  LobbyRoomRole,
  FreelancerRole,
  RankTier,
} from "@/types/lobby";

type TeamStatus = "forming" | "ready" | "applied" | "shortlisted" | "selected" | "closed";

interface TeamWithMeta {
  room: LobbyRoom;
  status: TeamStatus;
  myMembership: LobbyRoomMember;
  myRole: LobbyRoomRole;
  bidInfo?: {
    amount: number;
    duration_weeks: number;
    submitted_at: string;
  };
}

// Mock data
const mockTeams: TeamWithMeta[] = [
  {
    status: "forming",
    room: {
      id: "1",
      name: "電商平台全端開發",
      description: "",
      target_project_id: "proj-1",
      owner_id: "user-1",
      status: "recruiting",
      visibility: "public",
      min_rank_tier: "gold",
      min_on_time_rate: 90,
      min_first_pass_rate: 85,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      target_project: {
        id: "proj-1",
        title: "電商後台管理系統",
        budget_min: 150000,
        budget_max: 200000,
        duration_weeks: 8,
      },
      roles: [
        { id: "r1", room_id: "1", role: "frontend" as FreelancerRole, headcount: 1, min_rank_tier: "gold" as RankTier, min_on_time_rate: 90, profit_share_percentage: 25 },
        { id: "r2", room_id: "1", role: "backend" as FreelancerRole, headcount: 1, min_rank_tier: "gold" as RankTier, min_on_time_rate: 90, profit_share_percentage: 30 },
        { id: "r3", room_id: "1", role: "ui_ux" as FreelancerRole, headcount: 1, min_rank_tier: "silver" as RankTier, min_on_time_rate: 85, profit_share_percentage: 20 },
        { id: "r4", room_id: "1", role: "qa" as FreelancerRole, headcount: 1, min_rank_tier: "bronze" as RankTier, min_on_time_rate: 80, profit_share_percentage: 15 },
        { id: "r5", room_id: "1", role: "pm" as FreelancerRole, headcount: 1, min_rank_tier: "silver" as RankTier, min_on_time_rate: 85, profit_share_percentage: 10 },
      ],
      members: [
        { id: "m1", room_id: "1", user_id: "me", role: "frontend" as FreelancerRole, is_ready: true, joined_at: new Date().toISOString(), profile: { display_name: "Me", avatar_url: null } },
        { id: "m2", room_id: "1", user_id: "user-2", role: "backend" as FreelancerRole, is_ready: true, joined_at: new Date().toISOString(), profile: { display_name: "Bob", avatar_url: null } },
        { id: "m3", room_id: "1", user_id: "user-3", role: "ui_ux" as FreelancerRole, is_ready: false, joined_at: new Date().toISOString(), profile: { display_name: "Carol", avatar_url: null } },
      ],
    },
    myMembership: { id: "m1", room_id: "1", user_id: "me", role: "frontend" as FreelancerRole, is_ready: true, joined_at: new Date().toISOString(), profile: { display_name: "Me", avatar_url: null } },
    myRole: { id: "r1", room_id: "1", role: "frontend" as FreelancerRole, headcount: 1, min_rank_tier: "gold" as RankTier, min_on_time_rate: 90, profit_share_percentage: 25 },
  },
  {
    status: "ready",
    room: {
      id: "2",
      name: "AI 助理開發團隊",
      description: "",
      target_project_id: "proj-2",
      owner_id: "user-4",
      status: "full",
      visibility: "public",
      min_rank_tier: "platinum",
      min_on_time_rate: 95,
      min_first_pass_rate: 90,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      target_project: {
        id: "proj-2",
        title: "企業 AI 聊天助理",
        budget_min: 200000,
        budget_max: 300000,
        duration_weeks: 12,
      },
      roles: [
        { id: "r6", room_id: "2", role: "backend" as FreelancerRole, headcount: 1, min_rank_tier: "platinum" as RankTier, min_on_time_rate: 95, profit_share_percentage: 40 },
        { id: "r7", room_id: "2", role: "frontend" as FreelancerRole, headcount: 1, min_rank_tier: "gold" as RankTier, min_on_time_rate: 90, profit_share_percentage: 30 },
        { id: "r8", room_id: "2", role: "ui_ux" as FreelancerRole, headcount: 1, min_rank_tier: "gold" as RankTier, min_on_time_rate: 90, profit_share_percentage: 30 },
      ],
      members: [
        { id: "m4", room_id: "2", user_id: "user-4", role: "backend" as FreelancerRole, is_ready: true, joined_at: new Date().toISOString(), profile: { display_name: "David", avatar_url: null } },
        { id: "m5", room_id: "2", user_id: "me", role: "frontend" as FreelancerRole, is_ready: true, joined_at: new Date().toISOString(), profile: { display_name: "Me", avatar_url: null } },
        { id: "m6", room_id: "2", user_id: "user-5", role: "ui_ux" as FreelancerRole, is_ready: true, joined_at: new Date().toISOString(), profile: { display_name: "Eve", avatar_url: null } },
      ],
    },
    myMembership: { id: "m5", room_id: "2", user_id: "me", role: "frontend" as FreelancerRole, is_ready: true, joined_at: new Date().toISOString(), profile: { display_name: "Me", avatar_url: null } },
    myRole: { id: "r7", room_id: "2", role: "frontend" as FreelancerRole, headcount: 1, min_rank_tier: "gold" as RankTier, min_on_time_rate: 90, profit_share_percentage: 30 },
  },
  {
    status: "applied",
    room: {
      id: "3",
      name: "健身 App 開發",
      description: "",
      target_project_id: "proj-3",
      owner_id: "user-6",
      status: "bidding",
      visibility: "public",
      min_rank_tier: "silver",
      min_on_time_rate: 85,
      min_first_pass_rate: 80,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      target_project: {
        id: "proj-3",
        title: "健身追蹤 App",
        budget_min: 120000,
        budget_max: 150000,
        duration_weeks: 6,
      },
      roles: [
        { id: "r9", room_id: "3", role: "fullstack" as FreelancerRole, headcount: 1, min_rank_tier: "silver" as RankTier, min_on_time_rate: 85, profit_share_percentage: 50 },
        { id: "r10", room_id: "3", role: "ui_ux" as FreelancerRole, headcount: 1, min_rank_tier: "bronze" as RankTier, min_on_time_rate: 80, profit_share_percentage: 30 },
        { id: "r11", room_id: "3", role: "qa" as FreelancerRole, headcount: 1, min_rank_tier: "bronze" as RankTier, min_on_time_rate: 80, profit_share_percentage: 20 },
      ],
      members: [
        { id: "m7", room_id: "3", user_id: "user-6", role: "fullstack" as FreelancerRole, is_ready: true, joined_at: new Date().toISOString(), profile: { display_name: "Frank", avatar_url: null } },
        { id: "m8", room_id: "3", user_id: "me", role: "ui_ux" as FreelancerRole, is_ready: true, joined_at: new Date().toISOString(), profile: { display_name: "Me", avatar_url: null } },
        { id: "m9", room_id: "3", user_id: "user-7", role: "qa" as FreelancerRole, is_ready: true, joined_at: new Date().toISOString(), profile: { display_name: "Grace", avatar_url: null } },
      ],
    },
    myMembership: { id: "m8", room_id: "3", user_id: "me", role: "ui_ux" as FreelancerRole, is_ready: true, joined_at: new Date().toISOString(), profile: { display_name: "Me", avatar_url: null } },
    myRole: { id: "r10", room_id: "3", role: "ui_ux" as FreelancerRole, headcount: 1, min_rank_tier: "bronze" as RankTier, min_on_time_rate: 80, profit_share_percentage: 30 },
    bidInfo: {
      amount: 130000,
      duration_weeks: 6,
      submitted_at: "2026-01-20T10:00:00Z",
    },
  },
  {
    status: "selected",
    room: {
      id: "4",
      name: "企業官網重建",
      description: "",
      target_project_id: "proj-4",
      owner_id: "me",
      status: "closed",
      visibility: "public",
      min_rank_tier: "bronze",
      min_on_time_rate: 80,
      min_first_pass_rate: 75,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      target_project: {
        id: "proj-4",
        title: "企業形象官網",
        budget_min: 80000,
        budget_max: 100000,
        duration_weeks: 4,
      },
      roles: [
        { id: "r12", room_id: "4", role: "frontend" as FreelancerRole, headcount: 1, min_rank_tier: "bronze" as RankTier, min_on_time_rate: 80, profit_share_percentage: 60 },
        { id: "r13", room_id: "4", role: "ui_ux" as FreelancerRole, headcount: 1, min_rank_tier: "bronze" as RankTier, min_on_time_rate: 80, profit_share_percentage: 40 },
      ],
      members: [
        { id: "m10", room_id: "4", user_id: "me", role: "frontend" as FreelancerRole, is_ready: true, joined_at: new Date().toISOString(), profile: { display_name: "Me", avatar_url: null } },
        { id: "m11", room_id: "4", user_id: "user-8", role: "ui_ux" as FreelancerRole, is_ready: true, joined_at: new Date().toISOString(), profile: { display_name: "Henry", avatar_url: null } },
      ],
    },
    myMembership: { id: "m10", room_id: "4", user_id: "me", role: "frontend" as FreelancerRole, is_ready: true, joined_at: new Date().toISOString(), profile: { display_name: "Me", avatar_url: null } },
    myRole: { id: "r12", room_id: "4", role: "frontend" as FreelancerRole, headcount: 1, min_rank_tier: "bronze" as RankTier, min_on_time_rate: 80, profit_share_percentage: 60 },
    bidInfo: {
      amount: 85000,
      duration_weeks: 4,
      submitted_at: "2026-01-15T10:00:00Z",
    },
  },
];

const statusTabs: { value: TeamStatus; label: string }[] = [
  { value: "forming", label: "組隊中" },
  { value: "ready", label: "達標可投標" },
  { value: "applied", label: "已投標" },
  { value: "shortlisted", label: "入選待面試" },
  { value: "selected", label: "被選定" },
  { value: "closed", label: "已結束" },
];

export default function TeamsIndex() {
  const [isLoading, setIsLoading] = useState(true);
  const [teams] = useState<TeamWithMeta[]>(mockTeams);
  const [activeTab, setActiveTab] = useState<TeamStatus>("forming");

  useEffect(() => {
    document.title = "我的隊伍 - TrustCase";
    const timer = setTimeout(() => setIsLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  // Count teams by status
  const countByStatus = (status: TeamStatus) =>
    teams.filter((t) => t.status === status).length;

  const filteredTeams = teams.filter((t) => t.status === activeTab);

  const handleLeaveTeam = (teamId: string) => {
    console.log("Leave team:", teamId);
    // TODO: Implement leave team logic
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-1">
        {/* Page Header */}
        <div className="bg-background border-b border-gray-200">
          <div className="container-tight py-8">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-h1 text-gray-900 mb-2">我的隊伍</h1>
                <p className="text-body-lg text-gray-600">
                  管理你參與的組隊專案
                </p>
              </div>
              <Button asChild>
                <Link to="/lobby/create">
                  <Plus className="w-4 h-4 mr-2" />
                  建立房間
                </Link>
              </Button>
            </div>
          </div>
        </div>

        {/* Status Tabs */}
        <div className="bg-background border-b border-gray-200">
          <div className="container-tight">
            <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as TeamStatus)}>
              <TabsList className="h-auto flex-wrap justify-start bg-transparent p-0 gap-1">
                {statusTabs.map((tab) => {
                  const count = countByStatus(tab.value);
                  return (
                    <TabsTrigger
                      key={tab.value}
                      value={tab.value}
                      className="data-[state=active]:bg-primary data-[state=active]:text-white rounded-full px-4 py-2"
                    >
                      {tab.label}
                      {count > 0 && (
                        <span className="ml-1.5 text-xs">({count})</span>
                      )}
                    </TabsTrigger>
                  );
                })}
              </TabsList>
            </Tabs>
          </div>
        </div>

        {/* Content */}
        <div className="container-tight py-8">
          {isLoading ? (
            <div className="grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <RoomCardSkeleton key={i} />
              ))}
            </div>
          ) : filteredTeams.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-100 flex items-center justify-center">
                <Users className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-h4 text-gray-900 mb-2">
                你還沒有加入任何隊伍
              </h3>
              <p className="text-body text-gray-500 mb-6">
                到組隊大廳找一個適合你的隊伍，
                <br />
                或自己建立一個房間召集隊友！
              </p>
              <div className="flex justify-center gap-3">
                <Button variant="outline" asChild>
                  <Link to="/lobby/browse">前往組隊大廳</Link>
                </Button>
                <Button asChild>
                  <Link to="/lobby/create">建立房間</Link>
                </Button>
              </div>
            </div>
          ) : (
            <div className="grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
              {filteredTeams.map((team) => (
                <TeamCard
                  key={team.room.id}
                  room={team.room}
                  myMembership={team.myMembership}
                  myRole={team.myRole}
                  status={team.status}
                  bidInfo={team.bidInfo}
                  onLeaveTeam={() => handleLeaveTeam(team.room.id)}
                />
              ))}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
