import { useState, useEffect } from "react";
import { ExploreLayout } from "@/components/explore/ExploreLayout";
import { FilterBar } from "@/components/explore/FilterBar";
import { TalentCard } from "@/components/explore/TalentCard";
import { EmptyState } from "@/components/explore/EmptyState";
import { CardGridSkeleton } from "@/components/explore/CardSkeleton";
import { CTABanner } from "@/components/explore/CTABanner";
import {
  Pagination, PaginationContent, PaginationItem,
  PaginationLink, PaginationNext, PaginationPrevious,
} from "@/components/ui/pagination";

// ── 型別 ──────────────────────────────────────────
interface TalentListItem {
  id: string;
  displayName: string;
  location: string | null;
  availability: string | null;
  skills: { name: string; category: string }[];
  onTimeRate: number;
  firstPassRate: number;
  completedProjects: number;
  averageRating: number | null;
  totalReviews: number;
  // [未啟用] 待 rank 系統實作後加回
  // rankTier: string;
}

// ── Filter 選項 ───────────────────────────────────
const sortOptions = [
  { value: "recommended", label: "推薦排序" },
  { value: "ontime_high", label: "準時率高到低" },
  { value: "projects_high", label: "完成專案數" },
  // { value: "rank_high", label: "牌位高到低" },  // [未啟用] 待 rank 系統實作
];

const availabilityOptions = [
  { value: "all", label: "全部" },
  { value: "available", label: "可接案" },
  { value: "busy", label: "忙碌中" },
];

export default function ExploreTalents() {
  const [isLoading, setIsLoading] = useState(true);
  const [talents, setTalents] = useState<TalentListItem[]>([]);
  const [total, setTotal] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const [searchValue, setSearchValue] = useState("");
  const [sortValue, setSortValue] = useState("recommended");
  const [availabilityValue, setAvailabilityValue] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 12;

  useEffect(() => {
    document.title = "探索人才 - TrustCase";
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
            .map((us: any) => ({
              name: us.skills?.name ?? "",
              category: us.skills?.category ?? "framework",
            }))
            .filter((s: any) => s.name);

          return {
            id: u.id,
            displayName: u.display_name ?? "未命名",
            location: u.location ?? null,
            availability: u.service_settings?.availability ?? null,
            skills,
            onTimeRate: stats.on_time_rate
              ? Math.round(Number(stats.on_time_rate) * 100)
              : 0,
            firstPassRate: stats.first_pass_rate
              ? Math.round(Number(stats.first_pass_rate) * 100)
              : 0,
            completedProjects: stats.completed_projects ?? 0,
            averageRating: u.average_rating ?? null,
            totalReviews: u.total_reviews ?? 0,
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
    setAvailabilityValue("all");
    setCurrentPage(1);
  };

  // ── 前端 filter（search + availability）────────
  const filteredTalents = talents.filter((talent) => {
    if (
      searchValue &&
      !talent.displayName.toLowerCase().includes(searchValue.toLowerCase())
    ) {
      return false;
    }
    if (availabilityValue !== "all" && talent.availability !== availabilityValue) {
      return false;
    }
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
        // recommended: 評分優先
        return (b.averageRating ?? 0) - (a.averageRating ?? 0);
    }
  });

  const totalPages = Math.ceil(total / itemsPerPage);
  const activeFiltersCount = availabilityValue !== "all" ? 1 : 0;

  return (
    <ExploreLayout>
      {/* Page Header */}
      <div className="bg-background border-b border-gray-200">
        <div className="container-tight py-8">
          <h1 className="text-h1 text-gray-900 mb-2">探索人才</h1>
          <p className="text-body-lg text-gray-600">
            {isLoading ? "載入中..." : `${total} 位專業接案者等你挖掘`}
          </p>
        </div>
      </div>

      {/* Filter Bar */}
      <FilterBar
        searchPlaceholder="搜尋人才姓名..."
        searchValue={searchValue}
        onSearchChange={(v) => { setSearchValue(v); setCurrentPage(1); }}
        sortOptions={sortOptions}
        sortValue={sortValue}
        onSortChange={setSortValue}
        categoryOptions={availabilityOptions}
        categoryValue={availabilityValue}
        onCategoryChange={(v) => { setAvailabilityValue(v); setCurrentPage(1); }}
        activeFiltersCount={activeFiltersCount}
        onClearFilters={handleClearFilters}
      />

      {/* Content */}
      <div className="container-tight py-8">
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
                <TalentCard
                  key={talent.id}
                  id={talent.id}
                  userId={talent.id}
                  displayName={talent.displayName}
                  location={talent.location ?? ""}
                  skills={talent.skills.map((s) => s.name)}
                  onTimeRate={talent.onTimeRate}
                  firstPassRate={talent.firstPassRate}
                  completedProjects={talent.completedProjects}
                  averageRating={talent.averageRating ?? 0}
                  totalReviews={talent.totalReviews}
                  isAvailable={talent.availability === "available"}
                // [未啟用] 待 rank 系統實作後加回
                // rankTier={talent.rankTier}
                // role={talent.role}
                />
              ))}
            </div>

            <div className="mb-8">
              <CTABanner type="talents" />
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
    </ExploreLayout>
  );
}
