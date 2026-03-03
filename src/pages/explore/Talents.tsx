import { useState, useEffect } from "react";
import { ExploreLayout } from "@/components/explore/ExploreLayout";
import { FilterBar } from "@/components/explore/FilterBar";
import { TalentCard } from "@/components/explore/TalentCard";
import { EmptyState } from "@/components/explore/EmptyState";
import { CardGridSkeleton } from "@/components/explore/CardSkeleton";
import { CTABanner } from "@/components/explore/CTABanner";
import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from "@/components/ui/pagination";

// Mock data for demonstration
const mockTalents = [
  {
    id: "1",
    userId: "user-1",
    displayName: "David Chen",
    role: "fullstack",
    location: "台北",
    rankTier: "diamond",
    skills: ["React", "Node.js", "AWS", "PostgreSQL", "TypeScript"],
    onTimeRate: 98,
    firstPassRate: 92,
    completedProjects: 45,
    averageRating: 4.9,
    totalReviews: 38,
    isAvailable: true,
  },
  {
    id: "2",
    userId: "user-2",
    displayName: "Emily Wang",
    role: "ui_ux",
    location: "新竹",
    rankTier: "platinum",
    skills: ["Figma", "UI Design", "User Research", "Prototyping"],
    onTimeRate: 95,
    firstPassRate: 88,
    completedProjects: 32,
    averageRating: 4.8,
    totalReviews: 28,
    isAvailable: true,
  },
  {
    id: "3",
    userId: "user-3",
    displayName: "Kevin Liu",
    role: "backend",
    location: "台中",
    rankTier: "gold",
    skills: ["Python", "Django", "PostgreSQL", "Redis"],
    onTimeRate: 90,
    firstPassRate: 85,
    completedProjects: 23,
    averageRating: 4.6,
    totalReviews: 20,
    isAvailable: false,
  },
  {
    id: "4",
    userId: "user-4",
    displayName: "Sophie Lin",
    role: "frontend",
    location: "高雄",
    rankTier: "master",
    skills: ["React", "Vue", "TypeScript", "Tailwind CSS", "Next.js"],
    onTimeRate: 99,
    firstPassRate: 96,
    completedProjects: 67,
    averageRating: 4.95,
    totalReviews: 55,
    isAvailable: true,
  },
  {
    id: "5",
    userId: "user-5",
    displayName: "Jason Huang",
    role: "devops",
    location: "台北",
    rankTier: "silver",
    skills: ["Docker", "Kubernetes", "AWS", "CI/CD"],
    onTimeRate: 88,
    firstPassRate: 82,
    completedProjects: 15,
    averageRating: 4.5,
    totalReviews: 12,
    isAvailable: true,
  },
  {
    id: "6",
    userId: "user-6",
    displayName: "Amy Chen",
    role: "pm",
    location: "台北",
    rankTier: "gold",
    skills: ["Agile", "Scrum", "JIRA", "產品規劃"],
    onTimeRate: 94,
    firstPassRate: 90,
    completedProjects: 28,
    averageRating: 4.7,
    totalReviews: 24,
    isAvailable: true,
  },
  {
    id: "7",
    userId: "user-7",
    displayName: "Michael Wu",
    role: "fullstack",
    location: "新北",
    rankTier: "bronze",
    skills: ["React", "Express", "MongoDB"],
    onTimeRate: 85,
    firstPassRate: 78,
    completedProjects: 8,
    averageRating: 4.3,
    totalReviews: 6,
    isAvailable: true,
  },
  {
    id: "8",
    userId: "user-8",
    displayName: "Linda Tsai",
    role: "qa",
    location: "桃園",
    rankTier: "platinum",
    skills: ["自動化測試", "Selenium", "Cypress", "API Testing"],
    onTimeRate: 97,
    firstPassRate: 94,
    completedProjects: 41,
    averageRating: 4.85,
    totalReviews: 35,
    isAvailable: false,
  },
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

const rankOptions = [
  { value: "iron", label: "鐵牌" },
  { value: "bronze", label: "銅牌" },
  { value: "silver", label: "銀牌" },
  { value: "gold", label: "金牌" },
  { value: "platinum", label: "白金" },
  { value: "diamond", label: "鑽石" },
  { value: "master", label: "大師" },
  { value: "grandmaster", label: "宗師" },
];

const sortOptions = [
  { value: "recommended", label: "推薦排序" },
  { value: "rank_high", label: "牌位高到低" },
  { value: "ontime_high", label: "準時率高到低" },
  { value: "projects_high", label: "完成專案數" },
];

const skillOptions = [
  { value: "React", label: "React" },
  { value: "Vue", label: "Vue" },
  { value: "Node.js", label: "Node.js" },
  { value: "Python", label: "Python" },
  { value: "TypeScript", label: "TypeScript" },
  { value: "AWS", label: "AWS" },
  { value: "Docker", label: "Docker" },
  { value: "Figma", label: "Figma" },
];

const rankOrder = ["iron", "bronze", "silver", "gold", "platinum", "diamond", "master", "grandmaster"];

export default function ExploreTalents() {
  const [isLoading, setIsLoading] = useState(true);
  const [talents, setTalents] = useState(mockTalents);
  const [searchValue, setSearchValue] = useState("");
  const [sortValue, setSortValue] = useState("recommended");
  const [roleValue, setRoleValue] = useState("all");
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 12;

  useEffect(() => {
    document.title = "探索人才 - TrustCase";
    const timer = setTimeout(() => setIsLoading(false), 1000);
    return () => clearTimeout(timer);
  }, []);

  const handleClearFilters = () => {
    setSearchValue("");
    setRoleValue("all");
    setSelectedSkills([]);
  };

  // Filter logic
  const filteredTalents = talents.filter((talent) => {
    if (searchValue && !talent.displayName.toLowerCase().includes(searchValue.toLowerCase())) {
      return false;
    }
    if (roleValue !== "all" && talent.role !== roleValue) {
      return false;
    }
    if (selectedSkills.length > 0) {
      const hasSkill = selectedSkills.some((skill) =>
        talent.skills.includes(skill)
      );
      if (!hasSkill) return false;
    }
    return true;
  });

  // Sort logic
  const sortedTalents = [...filteredTalents].sort((a, b) => {
    switch (sortValue) {
      case "rank_high":
        return rankOrder.indexOf(b.rankTier) - rankOrder.indexOf(a.rankTier);
      case "ontime_high":
        return b.onTimeRate - a.onTimeRate;
      case "projects_high":
        return b.completedProjects - a.completedProjects;
      default:
        // Recommended: sort by rating then rank
        if (b.averageRating !== a.averageRating) {
          return b.averageRating - a.averageRating;
        }
        return rankOrder.indexOf(b.rankTier) - rankOrder.indexOf(a.rankTier);
    }
  });

  // Pagination
  const totalPages = Math.ceil(sortedTalents.length / itemsPerPage);
  const paginatedTalents = sortedTalents.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const activeFiltersCount =
    (roleValue !== "all" ? 1 : 0) + selectedSkills.length;

  return (
    <ExploreLayout>
      {/* Page Header */}
      <div className="bg-background border-b border-gray-200">
        <div className="container-tight py-8">
          <h1 className="text-h1 text-gray-900 mb-2">探索人才</h1>
          <p className="text-body-lg text-gray-600">
            {filteredTalents.length} 位專業接案者等你挖掘
          </p>
        </div>
      </div>

      {/* Filter Bar */}
      <FilterBar
        searchPlaceholder="搜尋人才姓名或技能..."
        searchValue={searchValue}
        onSearchChange={setSearchValue}
        sortOptions={sortOptions}
        sortValue={sortValue}
        onSortChange={setSortValue}
        categoryOptions={roleOptions}
        categoryValue={roleValue}
        onCategoryChange={setRoleValue}
        skillOptions={skillOptions}
        selectedSkills={selectedSkills}
        onSkillsChange={setSelectedSkills}
        activeFiltersCount={activeFiltersCount}
        onClearFilters={handleClearFilters}
      />

      {/* Content */}
      <div className="container-tight py-8">
        {isLoading ? (
          <CardGridSkeleton count={8} type="talent" />
        ) : paginatedTalents.length === 0 ? (
          <EmptyState onClearFilters={handleClearFilters} />
        ) : (
          <>
            <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 mb-8">
              {paginatedTalents.map((talent) => (
                <TalentCard key={talent.id} {...talent} />
              ))}
            </div>

            {/* CTA Banner */}
            <div className="mb-8">
              <CTABanner type="talents" />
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
