import { useState, useEffect, useMemo } from "react";
import { ProjectsLayout } from "@/components/projects/ProjectsLayout";
import { ProjectCard } from "@/components/projects/ProjectCard";
import { ProjectFilterBar } from "@/components/projects/ProjectFilterBar";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Sparkles } from "lucide-react";
import type { Project, ProjectFilters } from "@/types/projects";

// Mock data (已標記 AI 生成案件)
const mockProjects: Project[] = [
  {
    id: "1", title: "電商後台管理系統開發", description: "需要開發一個完整的電商後台管理系統...", category: "web_development", project_type: "team", status: "matching", client_id: "c1", budget_min: 80000, budget_max: 120000, budget_range: "range_30k_100k", duration_weeks: 6, deadline_at: "2026-03-15", skills: ["React", "Node.js", "PostgreSQL", "TypeScript"], is_anonymous: false, is_ai_generated: true, created_at: "2026-01-28T10:00:00Z", updated_at: "2026-01-28T10:00:00Z", client: { display_name: "TechCorp", avatar_url: null }, bid_count: 5, is_favorited: false,
  },
  {
    id: "2", title: "企業形象網站設計與開發", description: "設計並開發一個現代風格的企業形象網站...", category: "ui_ux", project_type: "solo", status: "matching", client_id: "c2", budget_min: 30000, budget_max: 50000, budget_range: "range_30k_100k", duration_weeks: 4, deadline_at: "2026-02-28", skills: ["Figma", "React", "Tailwind CSS"], is_anonymous: true, is_ai_generated: true, created_at: "2026-01-27T15:00:00Z", updated_at: "2026-01-27T15:00:00Z", client: { display_name: "DesignHub", avatar_url: null }, bid_count: 8, is_favorited: true,
  },
  {
    id: "3", title: "手機 APP 後端 API 開發", description: "為現有的手機 APP 開發 RESTful API...", category: "backend_api", project_type: "solo", status: "matching", client_id: "c3", budget_min: 50000, budget_max: 80000, budget_range: "range_30k_100k", duration_weeks: 5, deadline_at: null, skills: ["Node.js", "Express", "MongoDB", "Docker"], is_anonymous: false, created_at: "2026-01-26T09:00:00Z", updated_at: "2026-01-26T09:00:00Z", client: { display_name: "StartupX", avatar_url: null }, bid_count: 3, is_favorited: false,
  },
  {
    id: "4", title: "AI 聊天機器人整合", description: "將 OpenAI GPT API 整合到現有的客服系統中...", category: "ai_ml", project_type: "solo", status: "matching", client_id: "c4", budget_min: 100000, budget_max: 150000, budget_range: "range_100k_300k", duration_weeks: 8, deadline_at: "2026-04-01", skills: ["Python", "OpenAI", "LangChain", "FastAPI"], is_anonymous: false, is_ai_generated: true, created_at: "2026-01-25T14:00:00Z", updated_at: "2026-01-25T14:00:00Z", client: { display_name: "AI Solutions", avatar_url: null }, bid_count: 12, is_favorited: false,
  },
];

export default function ProjectsBrowse() {
  const [filters, setFilters] = useState<ProjectFilters>({});
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    document.title = "案件大廳 - TrustCase";
    const timer = setTimeout(() => {
      setProjects(mockProjects);
      setIsLoading(false);
    }, 500);
    return () => clearTimeout(timer);
  }, []);

  const handleFavorite = (projectId: string) => {
    setProjects((prev) =>
      prev.map((p) => p.id === projectId ? { ...p, is_favorited: !p.is_favorited } : p)
    );
  };

  const processedProjects = useMemo(() => {
    let result = projects.filter((p) => {
      if (filters.category && p.category !== filters.category) return false;
      if (filters.project_type && p.project_type !== filters.project_type) return false;
      if (filters.budget_range && p.budget_range !== filters.budget_range) return false;
      if (filters.skills && filters.skills.length > 0) {
        const hasSkill = filters.skills.some((s) => p.skills?.includes(s));
        if (!hasSkill) return false;
      }
      if (filters.search) {
        const searchLower = filters.search.toLowerCase();
        if (!p.title.toLowerCase().includes(searchLower) && !p.description.toLowerCase().includes(searchLower)) return false;
      }
      return true;
    });

    switch (filters.sort_by) {
      case "newest":
        result.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
        break;
      case "budget_high":
        result.sort((a, b) => (b.budget_max || 0) - (a.budget_max || 0));
        break;
      case "deadline_soon":
        result.sort((a, b) => {
          if (!a.deadline_at) return 1;
          if (!b.deadline_at) return -1;
          return new Date(a.deadline_at).getTime() - new Date(b.deadline_at).getTime();
        });
        break;
      default:
        break;
    }
    return result;
  }, [projects, filters]);

  const recommendedProjects = projects.filter((p) => p.is_ai_generated).slice(0, 3);

  return (
    <ProjectsLayout title="案件大廳" subtitle="找到適合你的下一個專案">
      <div className="mb-6">
        <ProjectFilterBar filters={filters} onFiltersChange={setFilters} />
      </div>

      {!isLoading && Object.keys(filters).length === 0 && recommendedProjects.length > 0 && (
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="w-5 h-5 text-indigo-600" />
            <h2 className="text-lg font-semibold text-gray-900">為你推薦 (AI 生成)</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {recommendedProjects.map((p) => (
              <ProjectCard
                key={p.id}
                id={p.id}
                title={p.title}
                description={p.description}
                clientName={p.client?.display_name || ""}
                isAnonymous={p.is_anonymous}
                createdAt={p.created_at}
                budgetMin={p.budget_min || undefined}
                budgetMax={p.budget_max || undefined}
                durationWeeks={p.duration_weeks || undefined}
                skills={p.skills || []}
                status={p.status}
                isFavorited={p.is_favorited}
                isAiGenerated={p.is_ai_generated}
                onFavoriteClick={() => handleFavorite(p.id)}
              />
            ))}
          </div>
        </div>
      )}

      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">
            所有案件
            {!isLoading && (
              <span className="text-sm font-normal text-gray-500 ml-2">
                ({processedProjects.length} 個)
              </span>
            )}
          </h2>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-48 w-full rounded-xl" />
            ))}
          </div>
        ) : processedProjects.length === 0 ? (
          <div className="text-center py-16 bg-gray-50 rounded-lg">
            <p className="text-gray-500 mb-4">沒有找到符合條件的案件</p>
            <Button variant="outline" onClick={() => setFilters({})}>
              清除篩選條件
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {processedProjects.map((p) => (
              <ProjectCard
                key={p.id}
                id={p.id}
                title={p.title}
                description={p.description}
                clientName={p.client?.display_name || ""}
                isAnonymous={p.is_anonymous}
                createdAt={p.created_at}
                budgetMin={p.budget_min || undefined}
                budgetMax={p.budget_max || undefined}
                durationWeeks={p.duration_weeks || undefined}
                skills={p.skills || []}
                status={p.status}
                isFavorited={p.is_favorited}
                isAiGenerated={p.is_ai_generated}
                onFavoriteClick={() => handleFavorite(p.id)}
              />
            ))}
          </div>
        )}
      </div>
    </ProjectsLayout>
  );
}