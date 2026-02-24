import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { TalentCardAuth } from "@/components/talents/TalentCardAuth";
import { TalentFilterBar } from "@/components/talents/TalentFilterBar";
import { InviteBidModal } from "@/components/talents/InviteBidModal";
import { CardGridSkeleton } from "@/components/explore/CardSkeleton";
import { EmptyState } from "@/components/explore/EmptyState";
import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from "@/components/ui/pagination";
import { toast } from "@/hooks/use-toast";

// Mock data
const mockTalents = [
  {
    id: "1",
    odels: "user-1",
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

const mockProjects = [
  { id: "proj-1", title: "電商後台管理系統" },
  { id: "proj-2", title: "社群平台 App" },
  { id: "proj-3", title: "企業官網改版" },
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

export default function TalentsIndex() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [talents, setTalents] = useState(mockTalents);
  const [favorites, setFavorites] = useState<string[]>([]);
  
  // Filters
  const [searchValue, setSearchValue] = useState("");
  const [sortValue, setSortValue] = useState("recommended");
  const [roleValue, setRoleValue] = useState("all");
  const [rankValue, setRankValue] = useState("all");
  const [availabilityValue, setAvailabilityValue] = useState("all");
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 12;

  // Invite Modal
  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [selectedTalent, setSelectedTalent] = useState<{ id: string; name: string } | null>(null);

  useEffect(() => {
    document.title = "人才庫 - TrustCase";
    const timer = setTimeout(() => setIsLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  const handleClearFilters = () => {
    setSearchValue("");
    setRoleValue("all");
    setRankValue("all");
    setAvailabilityValue("all");
    setSelectedSkills([]);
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

  const handleSubmitInvite = (projectId: string, message: string) => {
    toast({
      title: "邀請已送出",
      description: `已成功邀請 ${selectedTalent?.name} 投標`,
    });
    setInviteModalOpen(false);
    setSelectedTalent(null);
  };

  // Filter logic
  const filteredTalents = talents.filter((talent) => {
    if (searchValue) {
      const search = searchValue.toLowerCase();
      const matchName = talent.displayName.toLowerCase().includes(search);
      const matchSkill = talent.skills.some((s) => s.toLowerCase().includes(search));
      if (!matchName && !matchSkill) return false;
    }
    if (roleValue !== "all" && talent.role !== roleValue) return false;
    if (rankValue !== "all" && talent.rankTier !== rankValue) return false;
    if (availabilityValue === "available" && !talent.isAvailable) return false;
    if (availabilityValue === "busy" && talent.isAvailable) return false;
    if (selectedSkills.length > 0) {
      const hasSkill = selectedSkills.some((skill) => talent.skills.includes(skill));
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
    (roleValue !== "all" ? 1 : 0) +
    (rankValue !== "all" ? 1 : 0) +
    (availabilityValue !== "all" ? 1 : 0) +
    selectedSkills.length;

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Header />
      <main className="flex-1 pt-16">
        {/* Page Header */}
        <div className="bg-background border-b border-gray-200">
          <div className="container-tight py-8">
            <h1 className="text-h1 text-gray-900 mb-2">人才庫</h1>
            <p className="text-body-lg text-gray-600">
              找到最適合你專案的專業人才
            </p>
          </div>
        </div>

        {/* Filter Bar */}
        <TalentFilterBar
          searchValue={searchValue}
          onSearchChange={setSearchValue}
          sortOptions={sortOptions}
          sortValue={sortValue}
          onSortChange={setSortValue}
          roleOptions={roleOptions}
          roleValue={roleValue}
          onRoleChange={setRoleValue}
          rankOptions={rankOptions}
          rankValue={rankValue}
          onRankChange={setRankValue}
          availabilityValue={availabilityValue}
          onAvailabilityChange={setAvailabilityValue}
          skillOptions={skillOptions}
          selectedSkills={selectedSkills}
          onSkillsChange={setSelectedSkills}
          activeFiltersCount={activeFiltersCount}
          onClearFilters={handleClearFilters}
        />

        {/* Content */}
        <div className="container-tight py-8">
          <p className="text-body-sm text-gray-500 mb-6">
            共 {filteredTalents.length} 位人才
          </p>

          {isLoading ? (
            <CardGridSkeleton count={8} type="talent" />
          ) : paginatedTalents.length === 0 ? (
            <EmptyState onClearFilters={handleClearFilters} />
          ) : (
            <>
              <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 mb-8">
                {paginatedTalents.map((talent) => (
                  <TalentCardAuth
                    key={talent.id}
                    {...talent}
                    userId={talent.userId || talent.id}
                    isFavorited={favorites.includes(talent.id)}
                    onInvite={handleInvite}
                    onToggleFavorite={handleToggleFavorite}
                  />
                ))}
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
      </main>
      <Footer />

      {/* Invite Modal */}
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
