import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Plus } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { LobbyFilterBar } from "@/components/lobby/LobbyFilterBar";
import { RoomCard } from "@/components/lobby/RoomCard";
import { RoomCardSkeleton } from "@/components/lobby/RoomCardSkeleton";
import { EmptyState } from "@/components/explore/EmptyState";
import {
  LobbyRoom,
  LobbyRoomRole,
  LobbyRoomMember,
  FreelancerRole,
  RankTier,
} from "@/types/lobby";

// Mock data for demo
const mockRooms: LobbyRoom[] = [
  {
    id: "1",
    name: "電商平台全端開發",
    description: "尋找隊友一起挑戰大型電商專案",
    target_project_id: "proj-1",
    owner_id: "user-1",
    status: "recruiting",
    visibility: "public",
    min_rank_tier: "gold",
    min_on_time_rate: 90,
    min_first_pass_rate: 85,
    created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date().toISOString(),
    owner_profile: { display_name: "Alice", avatar_url: null },
    owner_freelancer_profile: {
      rank_tier: "diamond",
      on_time_rate: 98,
      completed_projects: 45,
    },
    target_project: {
      id: "proj-1",
      title: "電商後台管理系統",
      budget_min: 150000,
      budget_max: 200000,
      duration_weeks: 8,
    },
    roles: [
      {
        id: "r1",
        room_id: "1",
        role: "frontend" as FreelancerRole,
        headcount: 1,
        min_rank_tier: "gold" as RankTier,
        min_on_time_rate: 90,
        profit_share_percentage: 25,
      },
      {
        id: "r2",
        room_id: "1",
        role: "backend" as FreelancerRole,
        headcount: 1,
        min_rank_tier: "gold" as RankTier,
        min_on_time_rate: 90,
        profit_share_percentage: 30,
      },
      {
        id: "r3",
        room_id: "1",
        role: "ui_ux" as FreelancerRole,
        headcount: 1,
        min_rank_tier: "silver" as RankTier,
        min_on_time_rate: 85,
        profit_share_percentage: 20,
      },
      {
        id: "r4",
        room_id: "1",
        role: "qa" as FreelancerRole,
        headcount: 1,
        min_rank_tier: "bronze" as RankTier,
        min_on_time_rate: 80,
        profit_share_percentage: 15,
      },
      {
        id: "r5",
        room_id: "1",
        role: "pm" as FreelancerRole,
        headcount: 1,
        min_rank_tier: "silver" as RankTier,
        min_on_time_rate: 85,
        profit_share_percentage: 10,
      },
    ],
    members: [
      {
        id: "m1",
        room_id: "1",
        user_id: "user-1",
        role: "frontend" as FreelancerRole,
        is_ready: true,
        joined_at: new Date().toISOString(),
        profile: { display_name: "Alice", avatar_url: null },
      },
      {
        id: "m2",
        room_id: "1",
        user_id: "user-2",
        role: "backend" as FreelancerRole,
        is_ready: true,
        joined_at: new Date().toISOString(),
        profile: { display_name: "Bob", avatar_url: null },
      },
      {
        id: "m3",
        room_id: "1",
        user_id: "user-3",
        role: "ui_ux" as FreelancerRole,
        is_ready: false,
        joined_at: new Date().toISOString(),
        profile: { display_name: "Carol", avatar_url: null },
      },
    ],
  },
  {
    id: "2",
    name: "AI 專案小組",
    description: "開發企業 AI 聊天助理",
    target_project_id: "proj-2",
    owner_id: "user-4",
    status: "almost_full",
    visibility: "public",
    min_rank_tier: "platinum",
    min_on_time_rate: 95,
    min_first_pass_rate: 90,
    created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date().toISOString(),
    owner_profile: { display_name: "Bob", avatar_url: null },
    owner_freelancer_profile: {
      rank_tier: "master",
      on_time_rate: 99,
      completed_projects: 78,
    },
    target_project: {
      id: "proj-2",
      title: "企業 AI 聊天助理",
      budget_min: 200000,
      budget_max: 300000,
      duration_weeks: 12,
    },
    roles: [
      {
        id: "r6",
        room_id: "2",
        role: "backend" as FreelancerRole,
        headcount: 1,
        min_rank_tier: "platinum" as RankTier,
        min_on_time_rate: 95,
        profit_share_percentage: 50,
      },
      {
        id: "r7",
        room_id: "2",
        role: "fullstack" as FreelancerRole,
        headcount: 1,
        min_rank_tier: "gold" as RankTier,
        min_on_time_rate: 90,
        profit_share_percentage: 30,
      },
      {
        id: "r8",
        room_id: "2",
        role: "frontend" as FreelancerRole,
        headcount: 1,
        min_rank_tier: "gold" as RankTier,
        min_on_time_rate: 90,
        profit_share_percentage: 20,
      },
    ],
    members: [
      {
        id: "m4",
        room_id: "2",
        user_id: "user-4",
        role: "backend" as FreelancerRole,
        is_ready: true,
        joined_at: new Date().toISOString(),
        profile: { display_name: "Bob", avatar_url: null },
      },
      {
        id: "m5",
        room_id: "2",
        user_id: "user-5",
        role: "fullstack" as FreelancerRole,
        is_ready: true,
        joined_at: new Date().toISOString(),
        profile: { display_name: "David", avatar_url: null },
      },
    ],
  },
  {
    id: "3",
    name: "Mobile App 團隊",
    description: "健身追蹤 App 開發",
    target_project_id: "proj-3",
    owner_id: "user-6",
    status: "recruiting",
    visibility: "public",
    min_rank_tier: "silver",
    min_on_time_rate: 85,
    min_first_pass_rate: 80,
    created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date().toISOString(),
    owner_profile: { display_name: "Carol", avatar_url: null },
    owner_freelancer_profile: {
      rank_tier: "platinum",
      on_time_rate: 96,
      completed_projects: 32,
    },
    target_project: {
      id: "proj-3",
      title: "健身追蹤 App",
      budget_min: 80000,
      budget_max: 120000,
      duration_weeks: 6,
    },
    roles: [
      {
        id: "r9",
        room_id: "3",
        role: "fullstack" as FreelancerRole,
        headcount: 1,
        min_rank_tier: "silver" as RankTier,
        min_on_time_rate: 85,
        profit_share_percentage: 45,
      },
      {
        id: "r10",
        room_id: "3",
        role: "backend" as FreelancerRole,
        headcount: 1,
        min_rank_tier: "silver" as RankTier,
        min_on_time_rate: 85,
        profit_share_percentage: 35,
      },
      {
        id: "r11",
        room_id: "3",
        role: "ui_ux" as FreelancerRole,
        headcount: 1,
        min_rank_tier: "bronze" as RankTier,
        min_on_time_rate: 80,
        profit_share_percentage: 20,
      },
    ],
    members: [
      {
        id: "m6",
        room_id: "3",
        user_id: "user-6",
        role: "fullstack" as FreelancerRole,
        is_ready: false,
        joined_at: new Date().toISOString(),
        profile: { display_name: "Carol", avatar_url: null },
      },
    ],
  },
];

export default function LobbyBrowse() {
  const [isLoading, setIsLoading] = useState(true);
  const [rooms] = useState<LobbyRoom[]>(mockRooms);

  // Filter states
  const [searchValue, setSearchValue] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [roleFilter, setRoleFilter] = useState("all");
  const [rankFilter, setRankFilter] = useState("iron");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortValue, setSortValue] = useState("newest");

  useEffect(() => {
    document.title = "組隊大廳 - TrustCase";
    const timer = setTimeout(() => setIsLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  // Filter logic
  const filteredRooms = rooms.filter((room) => {
    // Search
    if (
      searchValue &&
      !room.name.toLowerCase().includes(searchValue.toLowerCase())
    ) {
      return false;
    }

    // Role filter - check if room has vacancy for this role
    if (roleFilter !== "all") {
      const hasVacancy = room.roles?.some((r) => {
        const filledCount =
          room.members?.filter((m) => m.role === r.role).length || 0;
        return r.role === roleFilter && filledCount < r.headcount;
      });
      if (!hasVacancy) return false;
    }

    // Rank filter
    if (rankFilter !== "iron") {
      const rankOrder = [
        "iron",
        "bronze",
        "silver",
        "gold",
        "platinum",
        "diamond",
        "master",
        "grandmaster",
      ];
      const roomRankIndex = rankOrder.indexOf(room.min_rank_tier);
      const filterRankIndex = rankOrder.indexOf(rankFilter);
      if (roomRankIndex > filterRankIndex) return false;
    }

    // Status filter
    if (statusFilter !== "all" && room.status !== statusFilter) {
      return false;
    }

    return true;
  });

  // Sort logic
  const sortedRooms = [...filteredRooms].sort((a, b) => {
    switch (sortValue) {
      case "profit_high":
        const aMaxProfit = Math.max(
          ...(a.roles?.map((r) => r.profit_share_percentage) || [0])
        );
        const bMaxProfit = Math.max(
          ...(b.roles?.map((r) => r.profit_share_percentage) || [0])
        );
        return bMaxProfit - aMaxProfit;
      case "almost_full":
        const aRemaining =
          (a.roles?.reduce((sum, r) => sum + r.headcount, 0) || 0) -
          (a.members?.length || 0);
        const bRemaining =
          (b.roles?.reduce((sum, r) => sum + r.headcount, 0) || 0) -
          (b.members?.length || 0);
        return aRemaining - bRemaining;
      case "budget_high":
        return (
          (b.target_project?.budget_max || 0) -
          (a.target_project?.budget_max || 0)
        );
      default:
        return (
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );
    }
  });

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-1">
        {/* Page Header */}
        <div className="bg-background border-b border-gray-200">
          <div className="container-tight py-8">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-h1 text-gray-900 mb-2">組隊大廳</h1>
                <p className="text-body-lg text-gray-600">
                  找到隊友，一起挑戰更大的專案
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

        {/* Filter Bar */}
        <LobbyFilterBar
          searchValue={searchValue}
          onSearchChange={setSearchValue}
          categoryFilter={categoryFilter}
          onCategoryChange={setCategoryFilter}
          roleFilter={roleFilter}
          onRoleChange={setRoleFilter}
          rankFilter={rankFilter}
          onRankChange={setRankFilter}
          statusFilter={statusFilter}
          onStatusChange={setStatusFilter}
          sortValue={sortValue}
          onSortChange={setSortValue}
        />

        {/* Content */}
        <div className="container-tight py-8">
          {isLoading ? (
            <div className="grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <RoomCardSkeleton key={i} />
              ))}
            </div>
          ) : sortedRooms.length === 0 ? (
            <EmptyState
              title="目前沒有開放的房間"
              description="登入後可以建立自己的房間，或調整篩選條件"
            />
          ) : (
            <div className="grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
              {sortedRooms.map((room) => (
                <RoomCard key={room.id} room={room} />
              ))}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
