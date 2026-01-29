import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Users, Target, DollarSign, Shield } from "lucide-react";
import { ExploreLayout } from "@/components/explore/ExploreLayout";
import { FilterBar } from "@/components/explore/FilterBar";
import { EmptyState } from "@/components/explore/EmptyState";
import { CTABanner } from "@/components/explore/CTABanner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

// Mock data for demonstration
const mockRooms = [
  {
    id: "1",
    name: "電商平台開發團隊",
    targetProject: "大型電商平台開發",
    owner: { name: "Alice", rank: "diamond" },
    profitShare: { fe: 35, be: 40, ui: 25 },
    members: { current: 3, total: 5 },
    roles: [
      { role: "FE", filled: true },
      { role: "BE", filled: true },
      { role: "UI", filled: true },
      { role: "QA", filled: false },
      { role: "PM", filled: false },
    ],
    requirements: { minRank: "gold", minOnTimeRate: 90 },
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "2",
    name: "AI 專案小組",
    targetProject: "企業 AI 聊天助理",
    owner: { name: "Bob", rank: "master" },
    profitShare: { be: 50, ai: 30, fe: 20 },
    members: { current: 2, total: 4 },
    roles: [
      { role: "BE", filled: true },
      { role: "AI", filled: true },
      { role: "FE", filled: false },
      { role: "QA", filled: false },
    ],
    requirements: { minRank: "platinum", minOnTimeRate: 95 },
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "3",
    name: "Mobile App 團隊",
    targetProject: "健身追蹤 App",
    owner: { name: "Carol", rank: "platinum" },
    profitShare: { mobile: 45, be: 35, ui: 20 },
    members: { current: 1, total: 3 },
    roles: [
      { role: "Mobile", filled: true },
      { role: "BE", filled: false },
      { role: "UI", filled: false },
    ],
    requirements: { minRank: "silver", minOnTimeRate: 85 },
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

const rankConfig: Record<string, { label: string; color: string }> = {
  iron: { label: "鐵牌", color: "text-rank-iron" },
  bronze: { label: "銅牌", color: "text-rank-bronze" },
  silver: { label: "銀牌", color: "text-rank-silver" },
  gold: { label: "金牌", color: "text-rank-gold" },
  platinum: { label: "白金", color: "text-rank-platinum" },
  diamond: { label: "鑽石", color: "text-rank-diamond" },
  master: { label: "大師", color: "text-rank-master" },
  grandmaster: { label: "宗師", color: "text-rank-grandmaster" },
};

const sortOptions = [
  { value: "newest", label: "最新建立" },
  { value: "members", label: "成員最多" },
  { value: "almost_full", label: "即將滿員" },
];

interface RoomCardProps {
  room: typeof mockRooms[0];
}

function RoomCard({ room }: RoomCardProps) {
  const ownerRank = rankConfig[room.owner.rank] || rankConfig.iron;

  return (
    <div className="bg-card rounded-xl p-6 shadow-card border border-gray-100 card-hover">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-h4 text-gray-900 mb-1">{room.name}</h3>
          <p className="text-body-sm text-gray-500">
            目標案件：{room.targetProject}
          </p>
        </div>
      </div>

      {/* Owner & Profit Share */}
      <div className="space-y-3 mb-4 text-body-sm">
        <div className="flex items-center gap-2">
          <Users className="w-4 h-4 text-gray-400" />
          <span className="text-gray-600">房主：</span>
          <span className="text-gray-900">@{room.owner.name}</span>
          <span className={`font-medium ${ownerRank.color}`}>
            ({ownerRank.label})
          </span>
        </div>
        <div className="flex items-center gap-2">
          <DollarSign className="w-4 h-4 text-gray-400" />
          <span className="text-gray-600">預計分潤：</span>
          <span className="text-gray-900">
            {Object.entries(room.profitShare)
              .map(([role, pct]) => `${role.toUpperCase()} ${pct}%`)
              .join(" / ")}
          </span>
        </div>
      </div>

      {/* Members Status */}
      <div className="mb-4">
        <div className="flex items-center gap-2 mb-2">
          <Target className="w-4 h-4 text-gray-400" />
          <span className="text-body-sm text-gray-600">
            成員狀態：{room.members.current}/{room.members.total}
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          {room.roles.map((r, i) => (
            <Badge
              key={i}
              variant={r.filled ? "default" : "outline"}
              className={r.filled ? "" : "border-dashed"}
            >
              {r.role} {r.filled ? "✓" : "缺"}
            </Badge>
          ))}
        </div>
      </div>

      {/* Requirements */}
      <div className="flex items-center gap-2 text-body-sm text-gray-500 mb-4">
        <Shield className="w-4 h-4" />
        <span>
          門檻：{rankConfig[room.requirements.minRank]?.label} 以上 ·
          準時率 {"> "}{room.requirements.minOnTimeRate}%
        </span>
      </div>

      {/* CTA */}
      <Button variant="outline" className="w-full" asChild>
        <Link to={`/explore/lobby/${room.id}`}>查看詳情</Link>
      </Button>
    </div>
  );
}

function RoomCardSkeleton() {
  return (
    <div className="bg-card rounded-xl p-6 shadow-card border border-gray-100">
      <div className="mb-4">
        <Skeleton className="w-3/4 h-6 mb-2" />
        <Skeleton className="w-1/2 h-4" />
      </div>
      <div className="space-y-2 mb-4">
        <Skeleton className="w-full h-4" />
        <Skeleton className="w-2/3 h-4" />
      </div>
      <Skeleton className="w-1/3 h-4 mb-2" />
      <div className="flex gap-2 mb-4">
        <Skeleton className="w-16 h-6" />
        <Skeleton className="w-16 h-6" />
        <Skeleton className="w-16 h-6" />
      </div>
      <Skeleton className="w-full h-10" />
    </div>
  );
}

export default function ExploreLobby() {
  const [isLoading, setIsLoading] = useState(true);
  const [rooms, setRooms] = useState(mockRooms);
  const [searchValue, setSearchValue] = useState("");
  const [sortValue, setSortValue] = useState("newest");

  useEffect(() => {
    document.title = "組隊大廳 - TrustCase";
    const timer = setTimeout(() => setIsLoading(false), 1000);
    return () => clearTimeout(timer);
  }, []);

  // Filter logic
  const filteredRooms = rooms.filter((room) => {
    if (searchValue && !room.name.toLowerCase().includes(searchValue.toLowerCase())) {
      return false;
    }
    return true;
  });

  // Sort logic
  const sortedRooms = [...filteredRooms].sort((a, b) => {
    switch (sortValue) {
      case "members":
        return b.members.current - a.members.current;
      case "almost_full":
        const aRemaining = a.members.total - a.members.current;
        const bRemaining = b.members.total - b.members.current;
        return aRemaining - bRemaining;
      default:
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    }
  });

  return (
    <ExploreLayout>
      {/* Page Header */}
      <div className="bg-background border-b border-gray-200">
        <div className="container-tight py-8">
          <h1 className="text-h1 text-gray-900 mb-2">組隊大廳</h1>
          <p className="text-body-lg text-gray-600">
            找到隊友，一起挑戰更大的專案
          </p>
        </div>
      </div>

      {/* Filter Bar */}
      <FilterBar
        searchPlaceholder="搜尋房間名稱..."
        searchValue={searchValue}
        onSearchChange={setSearchValue}
        sortOptions={sortOptions}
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
            description="登入後可以建立自己的房間"
          />
        ) : (
          <>
            <div className="grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3 mb-8">
              {sortedRooms.map((room) => (
                <RoomCard key={room.id} room={room} />
              ))}
            </div>

            {/* CTA Banner */}
            <CTABanner type="lobby" />
          </>
        )}
      </div>
    </ExploreLayout>
  );
}
