import { useState, useEffect } from "react";
import { ExploreLayout } from "@/components/explore/ExploreLayout";
import { FilterBar } from "@/components/explore/FilterBar";
import { ProjectCard } from "@/components/explore/ProjectCard";
import { EmptyState } from "@/components/explore/EmptyState";
import { CardGridSkeleton } from "@/components/explore/CardSkeleton";
import { CTABanner } from "@/components/explore/CTABanner";
import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from "@/components/ui/pagination";
import { useToast } from "@/hooks/use-toast";

// Mock data for demonstration
const mockProjects = [
  {
    id: "1",
    title: "電商後台管理系統開發",
    description: "需要一個完整的電商後台，包含商品管理、訂單處理、會員系統與數據報表功能。希望採用 React + Node.js 技術棧。",
    isAnonymous: true,
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    budgetMin: 80000,
    budgetMax: 120000,
    durationWeeks: 6,
    skills: ["React", "Node.js", "PostgreSQL", "TypeScript"],
    status: "matching",
  },
  {
    id: "2",
    title: "企業官網重新設計",
    description: "傳統製造業公司需要現代化的企業官網，包含公司介紹、產品展示、聯絡表單等功能。",
    isAnonymous: false,
    clientName: "陳先生",
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    budgetMin: 30000,
    budgetMax: 50000,
    durationWeeks: 3,
    skills: ["React", "Tailwind CSS", "Responsive Design"],
    status: "matching",
  },
  {
    id: "3",
    title: "手機 App MVP 開發",
    description: "健身追蹤 App，需要 iOS 和 Android 版本，核心功能包含運動記錄、進度追蹤、社群分享。",
    isAnonymous: true,
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    budgetMin: 150000,
    budgetMax: 250000,
    durationWeeks: 12,
    skills: ["React Native", "Firebase", "UI/UX"],
    status: "matching",
  },
  {
    id: "4",
    title: "API 串接與資料整合",
    description: "需要將多個第三方 API 整合到現有系統，包含金流、物流、發票等服務的串接。",
    isAnonymous: true,
    createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    budgetMin: 40000,
    budgetMax: 60000,
    durationWeeks: 4,
    skills: ["Node.js", "REST API", "Python"],
    status: "matching",
  },
  {
    id: "5",
    title: "AI 聊天機器人開發",
    description: "客服用途的 AI 聊天機器人，需要能理解中文並回答產品相關問題，整合到現有網站。",
    isAnonymous: true,
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    budgetMin: 100000,
    budgetMax: 180000,
    durationWeeks: 8,
    skills: ["Python", "OpenAI", "LangChain", "React"],
    status: "matching",
  },
  {
    id: "6",
    title: "電子報系統建置",
    description: "行銷團隊需要自動化電子報發送系統，包含訂閱管理、模板設計、發送排程與成效追蹤。",
    isAnonymous: false,
    clientName: "林小姐",
    createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
    budgetMin: 25000,
    budgetMax: 40000,
    durationWeeks: 3,
    skills: ["Node.js", "SendGrid", "React"],
    status: "matching",
  },
];

const categoryOptions = [
  { value: "web_development", label: "網站開發" },
  { value: "app_development", label: "APP開發" },
  { value: "ui_ux", label: "UI/UX" },
  { value: "backend_api", label: "後端API" },
  { value: "database", label: "資料庫" },
  { value: "devops", label: "DevOps" },
  { value: "ai_ml", label: "AI/ML" },
  { value: "other", label: "其他" },
];

const budgetOptions = [
  { value: "under_10k", label: "< 1萬" },
  { value: "range_10k_30k", label: "1-3萬" },
  { value: "range_30k_100k", label: "3-10萬" },
  { value: "range_100k_300k", label: "10-30萬" },
  { value: "over_300k", label: "> 30萬" },
];

const sortOptions = [
  { value: "newest", label: "最新發布" },
  { value: "budget_high", label: "預算高到低" },
  { value: "budget_low", label: "預算低到高" },
  { value: "deadline", label: "即將截止" },
];

const skillOptions = [
  { value: "React", label: "React" },
  { value: "Vue", label: "Vue" },
  { value: "Node.js", label: "Node.js" },
  { value: "Python", label: "Python" },
  { value: "TypeScript", label: "TypeScript" },
  { value: "PostgreSQL", label: "PostgreSQL" },
  { value: "AWS", label: "AWS" },
  { value: "Docker", label: "Docker" },
];

export default function ExploreProjects() {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(true);
  const [projects, setProjects] = useState(mockProjects);
  const [searchValue, setSearchValue] = useState("");
  const [sortValue, setSortValue] = useState("newest");
  const [categoryValue, setCategoryValue] = useState("all");
  const [budgetValue, setBudgetValue] = useState("all");
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 12;

  useEffect(() => {
    document.title = "探索案件 - TrustCase";
    // Simulate loading
    const timer = setTimeout(() => setIsLoading(false), 1000);
    return () => clearTimeout(timer);
  }, []);

  const handleClearFilters = () => {
    setSearchValue("");
    setCategoryValue("all");
    setBudgetValue("all");
    setSelectedSkills([]);
  };

  const handleFavorite = (projectId: string) => {
    // For demo, just show toast
    toast({
      title: "請先登入",
      description: "登入後即可收藏案件",
    });
  };

  // Filter logic
  const filteredProjects = projects.filter((project) => {
    if (searchValue && !project.title.toLowerCase().includes(searchValue.toLowerCase())) {
      return false;
    }
    if (selectedSkills.length > 0) {
      const hasSkill = selectedSkills.some((skill) =>
        project.skills.includes(skill)
      );
      if (!hasSkill) return false;
    }
    return true;
  });

  // Sort logic
  const sortedProjects = [...filteredProjects].sort((a, b) => {
    switch (sortValue) {
      case "budget_high":
        return (b.budgetMax || 0) - (a.budgetMax || 0);
      case "budget_low":
        return (a.budgetMin || 0) - (b.budgetMin || 0);
      case "deadline":
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      default:
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    }
  });

  // Pagination
  const totalPages = Math.ceil(sortedProjects.length / itemsPerPage);
  const paginatedProjects = sortedProjects.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const activeFiltersCount =
    (categoryValue !== "all" ? 1 : 0) +
    (budgetValue !== "all" ? 1 : 0) +
    selectedSkills.length;

  return (
    <ExploreLayout>
      {/* Page Header */}
      <div className="bg-background border-b border-gray-200">
        <div className="container-tight py-8">
          <h1 className="text-h1 text-gray-900 mb-2">探索案件</h1>
          <p className="text-body-lg text-gray-600">
            共 {filteredProjects.length} 個進行中案件
          </p>
        </div>
      </div>

      {/* Filter Bar */}
      <FilterBar
        searchPlaceholder="搜尋案件標題或技能..."
        searchValue={searchValue}
        onSearchChange={setSearchValue}
        sortOptions={sortOptions}
        sortValue={sortValue}
        onSortChange={setSortValue}
        categoryOptions={categoryOptions}
        categoryValue={categoryValue}
        onCategoryChange={setCategoryValue}
        budgetOptions={budgetOptions}
        budgetValue={budgetValue}
        onBudgetChange={setBudgetValue}
        skillOptions={skillOptions}
        selectedSkills={selectedSkills}
        onSkillsChange={setSelectedSkills}
        activeFiltersCount={activeFiltersCount}
        onClearFilters={handleClearFilters}
      />

      {/* Content */}
      <div className="container-tight py-8">
        {isLoading ? (
          <CardGridSkeleton count={6} type="project" />
        ) : paginatedProjects.length === 0 ? (
          <EmptyState onClearFilters={handleClearFilters} />
        ) : (
          <>
            <div className="grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3 mb-8">
              {paginatedProjects.map((project) => (
                <ProjectCard
                  key={project.id}
                  {...project}
                  onFavoriteClick={() => handleFavorite(project.id)}
                />
              ))}
            </div>

            {/* CTA Banner */}
            <div className="mb-8">
              <CTABanner type="projects" />
            </div>

            {/* Pagination */}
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
