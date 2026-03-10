import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Plus, Users, Eye, FileText } from "lucide-react";
import { AuthenticatedLayout } from "@/components/layout/AuthenticatedLayout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TeamCard } from "@/components/lobby/TeamCard";
import { RoomCardSkeleton } from "@/components/lobby/RoomCardSkeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useAuth } from "@/hooks/useAuth";
import {
  LobbyRoom,
  LobbyRoomMember,
  LobbyRoomRole,
  FreelancerRole,
  RankTier,
  freelancerRoleLabels,
} from "@/types/lobby";
import { format } from "date-fns";
import { zhTW } from "date-fns/locale";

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

// Mock data for freelancers (接案者) - teams they joined
const mockFreelancerTeams: TeamWithMeta[] = [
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
];

// Mock data for clients (案主) - teams targeting their projects
interface ClientTeamView {
  room: LobbyRoom;
  roomStatus: "recruiting" | "full" | "bidding" | "closed";
  membersCount: number;
  totalSlots: number;
  createdAt: string;
  targetProjectTitle: string;
}

const mockClientTeams: ClientTeamView[] = [
  {
    room: {
      id: "team-1",
      name: "專業全端團隊",
      description: "經驗豐富的全端開發團隊，專注於電商解決方案",
      target_project_id: "my-proj-1",
      owner_id: "user-1",
      status: "full",
      visibility: "public",
      min_rank_tier: "gold",
      min_on_time_rate: 90,
      min_first_pass_rate: 85,
      created_at: "2026-01-25T10:00:00Z",
      updated_at: "2026-01-28T10:00:00Z",
      roles: [
        { id: "r1", room_id: "team-1", role: "frontend" as FreelancerRole, headcount: 1, min_rank_tier: "gold" as RankTier, min_on_time_rate: 90, profit_share_percentage: 30 },
        { id: "r2", room_id: "team-1", role: "backend" as FreelancerRole, headcount: 1, min_rank_tier: "gold" as RankTier, min_on_time_rate: 90, profit_share_percentage: 40 },
        { id: "r3", room_id: "team-1", role: "ui_ux" as FreelancerRole, headcount: 1, min_rank_tier: "silver" as RankTier, min_on_time_rate: 85, profit_share_percentage: 30 },
      ],
      members: [
        { id: "m1", room_id: "team-1", user_id: "user-1", role: "frontend" as FreelancerRole, is_ready: true, joined_at: new Date().toISOString(), profile: { display_name: "Alice", avatar_url: null } },
        { id: "m2", room_id: "team-1", user_id: "user-2", role: "backend" as FreelancerRole, is_ready: true, joined_at: new Date().toISOString(), profile: { display_name: "Bob", avatar_url: null } },
        { id: "m3", room_id: "team-1", user_id: "user-3", role: "ui_ux" as FreelancerRole, is_ready: true, joined_at: new Date().toISOString(), profile: { display_name: "Carol", avatar_url: null } },
      ],
    },
    roomStatus: "full",
    membersCount: 3,
    totalSlots: 3,
    createdAt: "2026-01-25T10:00:00Z",
    targetProjectTitle: "電商後台管理系統開發",
  },
  {
    room: {
      id: "team-2",
      name: "敏捷開發小隊",
      description: "採用敏捷開發方法，快速迭代交付",
      target_project_id: "my-proj-1",
      owner_id: "user-4",
      status: "recruiting",
      visibility: "public",
      min_rank_tier: "silver",
      min_on_time_rate: 85,
      min_first_pass_rate: 80,
      created_at: "2026-01-27T10:00:00Z",
      updated_at: "2026-01-30T10:00:00Z",
      roles: [
        { id: "r4", room_id: "team-2", role: "fullstack" as FreelancerRole, headcount: 2, min_rank_tier: "silver" as RankTier, min_on_time_rate: 85, profit_share_percentage: 50 },
        { id: "r5", room_id: "team-2", role: "qa" as FreelancerRole, headcount: 1, min_rank_tier: "bronze" as RankTier, min_on_time_rate: 80, profit_share_percentage: 20 },
      ],
      members: [
        { id: "m4", room_id: "team-2", user_id: "user-4", role: "fullstack" as FreelancerRole, is_ready: true, joined_at: new Date().toISOString(), profile: { display_name: "David", avatar_url: null } },
      ],
    },
    roomStatus: "recruiting",
    membersCount: 1,
    totalSlots: 3,
    createdAt: "2026-01-27T10:00:00Z",
    targetProjectTitle: "電商後台管理系統開發",
  },
  {
    room: {
      id: "team-3",
      name: "設計優先團隊",
      description: "以用戶體驗為核心，打造精品網站",
      target_project_id: "my-proj-2",
      owner_id: "user-5",
      status: "bidding",
      visibility: "public",
      min_rank_tier: "gold",
      min_on_time_rate: 90,
      min_first_pass_rate: 90,
      created_at: "2026-01-20T10:00:00Z",
      updated_at: "2026-01-28T10:00:00Z",
      roles: [
        { id: "r6", room_id: "team-3", role: "ui_ux" as FreelancerRole, headcount: 1, min_rank_tier: "gold" as RankTier, min_on_time_rate: 90, profit_share_percentage: 40 },
        { id: "r7", room_id: "team-3", role: "frontend" as FreelancerRole, headcount: 1, min_rank_tier: "gold" as RankTier, min_on_time_rate: 90, profit_share_percentage: 60 },
      ],
      members: [
        { id: "m5", room_id: "team-3", user_id: "user-5", role: "ui_ux" as FreelancerRole, is_ready: true, joined_at: new Date().toISOString(), profile: { display_name: "Eve", avatar_url: null } },
        { id: "m6", room_id: "team-3", user_id: "user-6", role: "frontend" as FreelancerRole, is_ready: true, joined_at: new Date().toISOString(), profile: { display_name: "Frank", avatar_url: null } },
      ],
    },
    roomStatus: "bidding",
    membersCount: 2,
    totalSlots: 2,
    createdAt: "2026-01-20T10:00:00Z",
    targetProjectTitle: "企業形象網站",
  },
];

const freelancerStatusTabs: { value: TeamStatus; label: string }[] = [
  { value: "forming", label: "組隊中" },
  { value: "ready", label: "達標可投標" },
  { value: "applied", label: "已投標" },
  { value: "shortlisted", label: "入選待面試" },
  { value: "selected", label: "被選定" },
  { value: "closed", label: "已結束" },
];

const clientStatusTabs: { value: string; label: string }[] = [
  { value: "all", label: "全部" },
  { value: "recruiting", label: "招募中" },
  { value: "full", label: "已滿員" },
  { value: "bidding", label: "已投標" },
];

const roomStatusLabels: Record<string, string> = {
  recruiting: "招募中",
  full: "已滿員",
  bidding: "已投標",
  closed: "已結束",
};

const roomStatusColors: Record<string, string> = {
  recruiting: "bg-blue-100 text-blue-700",
  full: "bg-green-100 text-green-700",
  bidding: "bg-purple-100 text-purple-700",
  closed: "bg-gray-100 text-gray-700",
};

export default function TeamsIndex() {
  const { profile, isLoading: authLoading } = useAuth(true);
  const [isLoading, setIsLoading] = useState(true);
  const [freelancerTeams] = useState<TeamWithMeta[]>(mockFreelancerTeams);
  const [clientTeams] = useState<ClientTeamView[]>(mockClientTeams);
  const [activeFreelancerTab, setActiveFreelancerTab] = useState<TeamStatus>("forming");
  const [activeClientTab, setActiveClientTab] = useState<string>("all");

  const isClient = profile?.role === "client";

  useEffect(() => {
    document.title = isClient ? "組隊狀況 - TrustCase" : "我的隊伍 - TrustCase";
    const timer = setTimeout(() => setIsLoading(false), 800);
    return () => clearTimeout(timer);
  }, [isClient]);

  // Freelancer: Count teams by status
  const countFreelancerByStatus = (status: TeamStatus) =>
    freelancerTeams.filter((t) => t.status === status).length;

  const filteredFreelancerTeams = freelancerTeams.filter((t) => t.status === activeFreelancerTab);

  // Client: Count & filter
  const countClientByStatus = (status: string) => {
    if (status === "all") return clientTeams.length;
    return clientTeams.filter((t) => t.roomStatus === status).length;
  };

  const filteredClientTeams =
    activeClientTab === "all"
      ? clientTeams
      : clientTeams.filter((t) => t.roomStatus === activeClientTab);

  const handleLeaveTeam = (teamId: string) => {
    console.log("Leave team:", teamId);
  };

  if (authLoading) {
    return (
      <AuthenticatedLayout>
        <div className="grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <RoomCardSkeleton key={i} />
          ))}
        </div>
      </AuthenticatedLayout>
    );
  }

  // ==================== CLIENT VIEW ====================
  if (isClient) {
    return (
      <AuthenticatedLayout
        title="組隊狀況"
        subtitle="查看針對你案件的組隊情況"
        actions={
          <Button variant="outline" asChild>
            <Link to="/projects/mine">
              <FileText className="w-4 h-4 mr-2" />
              我的案件
            </Link>
          </Button>
        }
      >
        {/* Status Tabs */}
        <div className="mb-6">
          <Tabs value={activeClientTab} onValueChange={setActiveClientTab}>
            <TabsList className="h-auto flex-wrap justify-start bg-transparent p-0 gap-1">
              {clientStatusTabs.map((tab) => {
                const count = countClientByStatus(tab.value);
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

        {/* Content */}
        {isLoading ? (
          <div className="grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <RoomCardSkeleton key={i} />
            ))}
          </div>
        ) : filteredClientTeams.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-100 flex items-center justify-center">
              <Users className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              {activeClientTab === "all"
                ? "還沒有隊伍針對你的案件組隊"
                : `沒有${clientStatusTabs.find((t) => t.value === activeClientTab)?.label}的隊伍`}
            </h3>
            <p className="text-gray-500 mb-6">
              當有接案者針對你的案件組隊時，會顯示在這裡
            </p>
            <Button asChild>
              <Link to="/projects/mine">查看我的案件</Link>
            </Button>
          </div>
        ) : (
          <div className="grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
            {filteredClientTeams.map((team) => (
              <Card key={team.room.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-5">
                  {/* Header */}
                  <div className="flex items-start justify-between mb-3">
                    <Badge className={roomStatusColors[team.roomStatus]}>
                      {roomStatusLabels[team.roomStatus]}
                    </Badge>
                    <span className="text-xs text-gray-400">
                      {format(new Date(team.createdAt), "MM/dd", { locale: zhTW })}
                    </span>
                  </div>

                  {/* Team Name */}
                  <h3 className="font-semibold text-gray-900 mb-1 line-clamp-1">
                    {team.room.name}
                  </h3>

                  {/* Target Project */}
                  <p className="text-sm text-gray-500 mb-3">
                    目標案件：{team.targetProjectTitle}
                  </p>

                  {/* Description */}
                  {team.room.description && (
                    <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                      {team.room.description}
                    </p>
                  )}

                  {/* Progress */}
                  <div className="mb-4">
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-500">組隊進度</span>
                      <span className="text-gray-700">
                        {team.membersCount} / {team.totalSlots} 人
                      </span>
                    </div>
                    <Progress
                      value={(team.membersCount / team.totalSlots) * 100}
                      className="h-2"
                    />
                  </div>

                  {/* Members Preview */}
                  <div className="mb-4">
                    <p className="text-sm text-gray-500 mb-2">隊伍成員</p>
                    <div className="flex flex-wrap gap-2">
                      {team.room.members?.slice(0, 4).map((member) => (
                        <div
                          key={member.id}
                          className="flex items-center gap-1.5 bg-gray-50 rounded-full px-2 py-1"
                        >
                          <Avatar className="h-5 w-5">
                            <AvatarImage src={member.profile?.avatar_url || undefined} />
                            <AvatarFallback className="text-xs bg-primary-100 text-primary-600">
                              {member.profile?.display_name?.[0] || "U"}
                            </AvatarFallback>
                          </Avatar>
                          <span className="text-xs text-gray-700">
                            {freelancerRoleLabels[member.role]}
                          </span>
                        </div>
                      ))}
                      {(team.room.members?.length || 0) > 4 && (
                        <span className="text-xs text-gray-400 self-center">
                          +{(team.room.members?.length || 0) - 4}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Action */}
                  <Button variant="outline" size="sm" className="w-full" asChild>
                    <Link to={`/lobby/${team.room.id}?from=client-teams`}>
                      <Eye className="w-4 h-4 mr-2" />
                      查看詳情
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </AuthenticatedLayout>
    );
  }

  // ==================== FREELANCER VIEW ====================
  return (
    <AuthenticatedLayout
      title="我的隊伍"
      subtitle="管理你參與的組隊專案"
      actions={
        <Button asChild>
          <Link to="/lobby/create">
            <Plus className="w-4 h-4 mr-2" />
            建立房間
          </Link>
        </Button>
      }
    >
      {/* Status Tabs */}
      <div className="mb-6">
        <Tabs value={activeFreelancerTab} onValueChange={(v) => setActiveFreelancerTab(v as TeamStatus)}>
          <TabsList className="h-auto flex-wrap justify-start bg-transparent p-0 gap-1">
            {freelancerStatusTabs.map((tab) => {
              const count = countFreelancerByStatus(tab.value);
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

      {/* Content */}
      {isLoading ? (
        <div className="grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <RoomCardSkeleton key={i} />
          ))}
        </div>
      ) : filteredFreelancerTeams.length === 0 ? (
        <div className="text-center py-16">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-100 flex items-center justify-center">
            <Users className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            你還沒有加入任何隊伍
          </h3>
          <p className="text-gray-500 mb-6">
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
          {filteredFreelancerTeams.map((team) => (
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
    </AuthenticatedLayout>
  );
}
