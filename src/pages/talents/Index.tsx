import { useState, useEffect } from "react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { TalentCardAuth } from "@/components/talents/TalentCardAuth";
import { TalentFilterBar } from "@/components/talents/TalentFilterBar";
import { InviteBidModal } from "@/components/talents/InviteBidModal";
import { CardGridSkeleton } from "@/components/explore/CardSkeleton";
import { EmptyState } from "@/components/explore/EmptyState";
import {
  Pagination, PaginationContent, PaginationItem,
  PaginationLink, PaginationNext, PaginationPrevious,
} from "@/components/ui/pagination";
import { toast } from "@/hooks/use-toast";

// ── 型別 ──────────────────────────────────────────
interface TalentListItem {
  id: string;
  userId: string;
  displayName: string;
  location: string;
  availability: string;
  skills: string[];
  role: string | null;
  onTimeRate: number;
  firstPassRate: number;
  completedProjects: number;
  averageRating: number;
  totalReviews: number;
  isAvailable: boolean;
  // [未啟用] 待 rank 系統實作後加回
  // rankTier: string;
}

// ── Filter 選項 ───────────────────────────────────
const sortOptions = [
  { value: "recommended", label: "推薦排序" },
  { value: "ontime_high", label: "準時率高到低" },
  { value: "projects_high", label: "完成專案數" },
  // { value: "rank_high", label: "牌位高到低" }, // [未啟用]
];

const roleOptions = [
  { value: "frontend", label: "Frontend" },
  { value: "backend", label: "Backend" },
  { value: "fullstack", label: "Full-stack" },
  { value: "ui_ux", label: "UI/UX" },
  { value: "pm", label: "PM" },
  { value: "devops", label: "DevOps" },
  { value: "qa", label: "QA" },
];

// [未啟用] 待 rank 系統實作後解開
// const rankOptions = [
//   { value: "iron", label: "鐵牌" },
//   { value: "bronze", label: "銅牌" },
//   { value: "silver", label: "銀牌" },
//   { value: "gold", label: "金牌" },
//   { value: "platinum", label: "白金" },
//   { value: "diamond", label: "鑽石" },
//   { value: "master", label: "大師" },
//   { value: "grandmaster", label: "宗師" },
// ];

const mockProjects = [
  { id: "proj-1", title: "電商後台管理系統" },
  { id: "proj-2", title: "社群平台 App" },
  { id: "proj-3", title: "企業官網改版" },
];

export default function TalentsIndex() {
  const [isLoading, setIsLoading] = useState(true);
  const [talents, setTalents] = useState<TalentListItem[]>([]);
  const [total, setTotal] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [favorites, setFavorites] = useState<string[]>([]);

  // Filters
  const [searchValue, setSearchValue] = useState("");
  const [sortValue, setSortValue] = useState("recommended");
  const [roleValue, setRoleValue] = useState("all");
  const [availabilityValue, setAvailabilityValue] = useState("all");
  // [未啟用] const [rankValue, setRankValue] = useState("all");

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 12;

  // Invite Modal
  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [selectedTalent, setSelectedTalent] = useState<{ id: string; name: string } | null>(null);

  useEffect(() => {
    document.title = "人才庫 - TrustCase";
  }, []);

  // ── 抓 API 資料 ───────────────────────────────
  useEffect(() => {
    const fetchTalents = async () => {
      try {
        setIsLoading(true);
        const skip = (currentPage - 1) * itemsPerPage;
        const res = await fetch(`/api/v1/talents?skip=${skip}&limit=${itemsPerPage}`);
        if (!res.ok) throw new Error("載入失敗");

        const data = await res.json();

        const mapped: TalentListItem[] = (data.data ?? []).map((u: any) => {
          const stats = u.freelancer_stats ?? {};
          const skills = (u.user_skills ?? [])
            .map((us: any) => us.skills?.name ?? "")
            .filter(Boolean);

          const roleSkill = (u.user_skills ?? [])
            .find((us: any) => us.skills?.category === "professional_role");

          return {
            id: u.id,
            userId: u.id,
            displayName: u.display_name ?? "未命名",
            location: u.location ?? "",
            availability: u.service_settings?.availability ?? "",
            skills,
            role: roleSkill?.skills?.name ?? null,
            onTimeRate: stats.on_time_rate
              ? Math.round(Number(stats.on_time_rate) * 100)
              : 0,
            firstPassRate: stats.first_pass_rate
              ? Math.round(Number(stats.first_pass_rate) * 100)
              : 0,
            completedProjects: stats.completed_projects ?? 0,
            averageRating: u.average_rating ?? 0,
            totalReviews: u.total_reviews ?? 0,
            isAvailable: u.service_settings?.availability === "available",
          };
        });

        setTalents(mapped);
        setTotal(data.total ?? mapped.length);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchTalents();
  }, [currentPage]);

  const handleClearFilters = () => {
    setSearchValue("");
    setRoleValue("all");
    setAvailabilityValue("all");
    setCurrentPage(1);
  };

  const handleToggleFavorite = (id: string) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id]
    );
    toast({
      title: favorites.includes(id) ? "已取消收藏" : "已加入收藏",
    });
  };

  const handleInvite = (id: string) => {
    const talent = talents.find((t) => t.id === id);
    if (talent) {
      setSelectedTalent({ id, name: talent.displayName });
      setInviteModalOpen(true);
    }
  };

  const handleSubmitInvite = (_projectId: string, _message: string) => {
    toast({
      title: "邀請已送出",
      description: `已成功邀請 ${selectedTalent?.name} 投標`,
    });
    setInviteModalOpen(false);
    setSelectedTalent(null);
  };

  // ── 前端 filter ───────────────────────────────
  const filteredTalents = talents.filter((talent) => {
    if (searchValue) {
      const search = searchValue.toLowerCase();
      const matchName = talent.displayName.toLowerCase().includes(search);
      const matchSkill = talent.skills.some((s) => s.toLowerCase().includes(search));
      if (!matchName && !matchSkill) return false;
    }
    if (roleValue !== "all" && talent.role !== roleValue) return false;
    if (availabilityValue === "available" && !talent.isAvailable) return false;
    if (availabilityValue === "busy" && talent.isAvailable) return false;
    return true;
  });

  // ── 前端排序 ──────────────────────────────────
  const sortedTalents = [...filteredTalents].sort((a, b) => {
    switch (sortValue) {
      case "ontime_high":
        return b.onTimeRate - a.onTimeRate;
      case "projects_high":
        return b.completedProjects - a.completedProjects;
      default:
        return b.averageRating - a.averageRating;
    }
  });

  const totalPages = Math.ceil(total / itemsPerPage);
  const activeFiltersCount =
    (roleValue !== "all" ? 1 : 0) +
    (availabilityValue !== "all" ? 1 : 0);

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Header />
      <main className="flex-1 pt-16">
        {/* Page Header */}
        <div className="bg-background border-b border-gray-200">
          <div className="container-tight py-8">
            <h1 className="text-h1 text-gray-900 mb-2">人才庫</h1>
            <p className="text-body-lg text-gray-600">找到最適合你專案的專業人才</p>
          </div>
        </div>

        {/* Filter Bar */}
        <TalentFilterBar
          searchValue={searchValue}
          onSearchChange={(v) => { setSearchValue(v); setCurrentPage(1); }}
          sortOptions={sortOptions}
          sortValue={sortValue}
          onSortChange={setSortValue}
          roleOptions={roleOptions}
          roleValue={roleValue}
          onRoleChange={(v) => { setRoleValue(v); setCurrentPage(1); }}
          // [未啟用] rankOptions={rankOptions}
          // [未啟用] rankValue={rankValue}
          // [未啟用] onRankChange={setRankValue}
          rankOptions={[]}
          rankValue="all"
          onRankChange={() => {}}
          availabilityValue={availabilityValue}
          onAvailabilityChange={(v) => { setAvailabilityValue(v); setCurrentPage(1); }}
          skillOptions={[]}
          selectedSkills={[]}
          onSkillsChange={() => {}}
          activeFiltersCount={activeFiltersCount}
          onClearFilters={handleClearFilters}
        />

        {/* Content */}
        <div className="container-tight py-8">
          <p className="text-body-sm text-gray-500 mb-6">
            共 {isLoading ? "..." : filteredTalents.length} 位人才
          </p>

          {isLoading ? (
            <CardGridSkeleton count={8} type="talent" />
          ) : error ? (
            <p className="text-center text-gray-500 py-20">{error}</p>
          ) : sortedTalents.length === 0 ? (
            <EmptyState onClearFilters={handleClearFilters} />
          ) : (
            <>
              <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 mb-8">
                {sortedTalents.map((talent) => (
                  <TalentCardAuth
                    key={talent.id}
                    {...talent}
                    isFavorited={favorites.includes(talent.id)}
                    onInvite={handleInvite}
                    onToggleFavorite={handleToggleFavorite}
                  />
                ))}
              </div>

              {totalPages > 1 && (
                <Pagination>
                  <PaginationContent>
                    <PaginationItem>
                      <PaginationPrevious
                        onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                        className={currentPage === 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
                      />
                    </PaginationItem>
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                      <PaginationItem key={page}>
                        <PaginationLink
                          onClick={() => setCurrentPage(page)}
                          isActive={currentPage === page}
                          className="cursor-pointer"
                        >
                          {page}
                        </PaginationLink>
                      </PaginationItem>
                    ))}
                    <PaginationItem>
                      <PaginationNext
                        onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                        className={currentPage === totalPages ? "pointer-events-none opacity-50" : "cursor-pointer"}
                      />
                    </PaginationItem>
                  </PaginationContent>
                </Pagination>
              )}
            </>
          )}
        </div>
      </main>
      <Footer />

      {selectedTalent && (
        <InviteBidModal
          isOpen={inviteModalOpen}
          onClose={() => {
            setInviteModalOpen(false);
            setSelectedTalent(null);
          }}
          talentName={selectedTalent.name}
          talentId={selectedTalent.id}
          projects={mockProjects}
          onSubmit={handleSubmitInvite}
        />
      )}
    </div>
  );
}