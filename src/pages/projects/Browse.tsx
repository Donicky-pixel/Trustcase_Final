import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ProjectsLayout } from "@/components/projects/ProjectsLayout";
import { ProjectCard } from "@/components/projects/ProjectCard";
import { ProjectFilterBar } from "@/components/projects/ProjectFilterBar";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Sparkles, ArrowRight } from "lucide-react";
import type { Project, ProjectFilters } from "@/types/projects";

// Mock data for demonstration
const mockProjects: Project[] = [
  {
    id: "1",
    title: "電商後台管理系統開發",
    description: "需要開發一個完整的電商後台管理系統，包含商品管理、訂單管理、會員管理、報表分析等功能。系統需要支援多語系，並且有良好的權限控管機制。",
    category: "web_development",
    project_type: "team",
    status: "matching",
    client_id: "client-1",
    budget_min: 80000,
    budget_max: 120000,
    budget_range: "range_30k_100k",
    duration_weeks: 6,
    deadline_at: "2026-03-15",
    skills: ["React", "Node.js", "PostgreSQL", "TypeScript"],
    is_anonymous: false,
    created_at: "2026-01-28T10:00:00Z",
    updated_at: "2026-01-28T10:00:00Z",
    client: { display_name: "TechCorp", avatar_url: null },
    bid_count: 5,
    is_favorited: false,
  },
  {
    id: "2",
    title: "企業形象網站設計與開發",
    description: "需要設計並開發一個現代風格的企業形象網站，包含首頁、關於我們、服務項目、作品展示、聯絡我們等頁面。需要 RWD 支援並且有良好的 SEO。",
    category: "ui_ux",
    project_type: "solo",
    status: "matching",
    client_id: "client-2",
    budget_min: 30000,
    budget_max: 50000,
    budget_range: "range_30k_100k",
    duration_weeks: 4,
    deadline_at: "2026-02-28",
    skills: ["Figma", "React", "Tailwind CSS"],
    is_anonymous: true,
    created_at: "2026-01-27T15:00:00Z",
    updated_at: "2026-01-27T15:00:00Z",
    client: { display_name: "DesignHub", avatar_url: null },
    bid_count: 8,
    is_favorited: true,
  },
  {
    id: "3",
    title: "手機 APP 後端 API 開發",
    description: "為現有的手機 APP 開發 RESTful API，需要包含用戶認證、資料 CRUD、推播通知等功能。使用 Node.js + Express + MongoDB 技術棧。",
    category: "backend_api",
    project_type: "solo",
    status: "matching",
    client_id: "client-3",
    budget_min: 50000,
    budget_max: 80000,
    budget_range: "range_30k_100k",
    duration_weeks: 5,
    deadline_at: null,
    skills: ["Node.js", "Express", "MongoDB", "Docker"],
    is_anonymous: false,
    created_at: "2026-01-26T09:00:00Z",
    updated_at: "2026-01-26T09:00:00Z",
    client: { display_name: "StartupX", avatar_url: null },
    bid_count: 3,
    is_favorited: false,
  },
  {
    id: "4",
    title: "AI 聊天機器人整合",
    description: "需要將 OpenAI GPT API 整合到現有的客服系統中，實現自動回覆、意圖識別、對話歷史管理等功能。",
    category: "ai_ml",
    project_type: "solo",
    status: "matching",
    client_id: "client-4",
    budget_min: 100000,
    budget_max: 150000,
    budget_range: "range_100k_300k",
    duration_weeks: 8,
    deadline_at: "2026-04-01",
    skills: ["Python", "OpenAI", "LangChain", "FastAPI"],
    is_anonymous: false,
    created_at: "2026-01-25T14:00:00Z",
    updated_at: "2026-01-25T14:00:00Z",
    client: { display_name: "AI Solutions", avatar_url: null },
    bid_count: 12,
    is_favorited: false,
  },
  {
    id: "5",
    title: "DevOps 基礎設施建置",
    description: "協助建立 CI/CD pipeline、Docker 容器化部署、Kubernetes 叢集管理。需要熟悉 AWS 或 GCP 雲端服務。",
    category: "devops",
    project_type: "solo",
    status: "matching",
    client_id: "client-5",
    budget_min: 60000,
    budget_max: 90000,
    budget_range: "range_30k_100k",
    duration_weeks: 4,
    deadline_at: "2026-02-20",
    skills: ["Docker", "Kubernetes", "AWS", "GitHub Actions"],
    is_anonymous: true,
    created_at: "2026-01-24T11:00:00Z",
    updated_at: "2026-01-24T11:00:00Z",
    client: { display_name: null, avatar_url: null },
    bid_count: 2,
    is_favorited: false,
  },
];

// Recommended projects (subset)
const recommendedProjects = mockProjects.slice(0, 3);

export default function ProjectsBrowse() {
  const [filters, setFilters] = useState<ProjectFilters>({});
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    document.title = "案件大廳 - TrustCase";
    
    // Simulate loading
    const timer = setTimeout(() => {
      setProjects(mockProjects);
      setIsLoading(false);
    }, 500);

    return () => clearTimeout(timer);
  }, []);

  const handleFavorite = (projectId: string) => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === projectId ? { ...p, is_favorited: !p.is_favorited } : p
      )
    );
  };

  // Apply filters (simplified for mock)
  const filteredProjects = projects.filter((p) => {
    if (filters.category && p.category !== filters.category) return false;
    if (filters.project_type && p.project_type !== filters.project_type) return false;
    if (filters.budget_range && p.budget_range !== filters.budget_range) return false;
    if (filters.skills && filters.skills.length > 0) {
      const hasSkill = filters.skills.some((s) => p.skills?.includes(s));
      if (!hasSkill) return false;
    }
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      if (
        !p.title.toLowerCase().includes(searchLower) &&
        !p.description.toLowerCase().includes(searchLower)
      ) {
        return false;
      }
    }
    return true;
  });

  return (
    <ProjectsLayout
      title="案件大廳"
      subtitle="找到適合你的下一個專案"
    >
      {/* Filter Bar */}
      <div className="mb-6">
        <ProjectFilterBar
          filters={filters}
          onFiltersChange={setFilters}
        />
      </div>

      {/* Recommended Section */}
      {!isLoading && Object.keys(filters).length === 0 && (
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="w-5 h-5 text-primary-600" />
            <h2 className="text-lg font-semibold text-gray-900">為你推薦</h2>
            <span className="text-sm text-gray-500">基於你的技能與歷史</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {recommendedProjects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                onFavorite={handleFavorite}
              />
            ))}
          </div>
        </div>
      )}

      {/* Project List */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">
            所有案件
            {!isLoading && (
              <span className="text-sm font-normal text-gray-500 ml-2">
                ({filteredProjects.length} 個)
              </span>
            )}
          </h2>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="border border-border rounded-xl p-5">
                <div className="flex items-center gap-2 mb-3">
                  <Skeleton className="h-5 w-16" />
                  <Skeleton className="h-5 w-12" />
                </div>
                <Skeleton className="h-6 w-3/4 mb-2" />
                <Skeleton className="h-4 w-1/2 mb-3" />
                <Skeleton className="h-12 w-full mb-4" />
                <div className="flex gap-4 mb-4">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-4 w-16" />
                </div>
                <div className="flex gap-2">
                  <Skeleton className="h-5 w-16" />
                  <Skeleton className="h-5 w-16" />
                  <Skeleton className="h-5 w-16" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredProjects.length === 0 ? (
          <div className="text-center py-16 bg-gray-50 rounded-lg">
            <p className="text-gray-500 mb-4">
              沒有找到符合條件的案件
            </p>
            <Button variant="outline" onClick={() => setFilters({})}>
              清除篩選條件
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredProjects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                onFavorite={handleFavorite}
              />
            ))}
          </div>
        )}
      </div>

      {/* Pagination placeholder */}
      {!isLoading && filteredProjects.length > 0 && (
        <div className="flex justify-center mt-8">
          <Button variant="outline" disabled>
            載入更多案件
          </Button>
        </div>
      )}
    </ProjectsLayout>
  );
}
