import { useState, useMemo, useEffect } from "react";
import { ProjectsLayout } from "@/components/projects/ProjectsLayout";
import { ProjectCard } from "@/components/projects/ProjectCard";
import { ProjectFilterBar } from "@/components/projects/ProjectFilterBar";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Sparkles } from "lucide-react";
import type { Project, ProjectFilters } from "@/types/projects";

// 導入 Hook
import { listProjects } from "@/hooks/useProjects";

export default function ProjectsBrowse() {
  const [filters, setFilters] = useState<ProjectFilters>({});
  const [page, setPage] = useState(1);

  // 當篩選條件改變時，重設分頁到第一頁
  useEffect(() => {
    setPage(1);
  }, [JSON.stringify(filters)]);
  // 1. 呼叫 API 取得公開發布的案件
  // 透過 listProjects Hook 整合了 Axios 的 AbortController
  const {
    projects,
    loading: isLoading,
    hasMore
  } = listProjects({
    status: "published",
    page,
    page_size: 10,
    ...filters
  });

  const loadMore = () => {
    if (!isLoading && hasMore) {
      setPage(prev => prev + 1);
    }
  };



  // 2. 處理收藏邏輯 (串接 API 後，此處通常會改為呼叫收藏 API)
  const handleFavorite = (projectId: string) => {
    console.log("收藏專案 ID:", projectId);
    // 實作建議：這裡應串接收藏 API，成功後重新 fetch 或更新 local state
  };

  // 3. 前端篩選邏輯 (使用 useMemo 優化效能)
  const filteredProjects = useMemo(() => {
    if (!projects) return [];

    return projects.filter((p: Project) => {
      if (filters.category && p.category !== filters.category) return false;
      if (filters.project_type && p.project_type !== filters.project_type) return false;
      if (filters.budget_range && p.budget_range !== filters.budget_range) return false;
      if (filters.skills && filters.skills.length > 0) {
        const hasSkill = filters.skills.some((s) => p.skills?.includes(s));
        if (!hasSkill) return false;
      }
      if (filters.search) {
        const searchLower = filters.search.toLowerCase();
        return (
          p.title.toLowerCase().includes(searchLower) ||
          p.description.toLowerCase().includes(searchLower)
        );
      }
      return true;
    });
  }, [projects, filters]);

  // 為你推薦 (取前三筆作為範例)
  const recommendedProjects = useMemo(() => filteredProjects.slice(0, 3), [filteredProjects]);

  return (
    <ProjectsLayout
      title="案件大廳"
      subtitle="找到適合你的下一個專案"
    >
      {/* 篩選列 */}
      <div className="mb-6">
        <ProjectFilterBar
          filters={filters}
          onFiltersChange={setFilters}
        />
      </div>

      {/* 推薦區塊：僅在非搜尋狀態且非載入中顯示 */}
      {!isLoading && Object.keys(filters).length === 0 && recommendedProjects.length > 0 && (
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
                id={project.id}
                title={project.title}
                description={project.description}
                clientName={project.client?.display_name || undefined}
                isAnonymous={project.is_anonymous}
                createdAt={project.created_at}
                budgetMin={project.budget_min || undefined}
                budgetMax={project.budget_max || undefined}
                durationWeeks={project.duration_weeks || undefined}
                skills={project.skills || []}
                status={project.status}
                isFavorited={project.is_favorited}
                isAiGenerated={project.is_ai_generated}
                onFavoriteClick={() => handleFavorite(project.id)}
              />
            ))}
          </div>
        </div>
      )}

      {/* 所有專案列表 */}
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
          // 載入中的骨架屏 (Skeleton)
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="border border-border rounded-xl p-5">
                <Skeleton className="h-6 w-3/4 mb-4" />
                <Skeleton className="h-20 w-full mb-4" />
                <div className="flex gap-2">
                  <Skeleton className="h-5 w-16" />
                  <Skeleton className="h-5 w-16" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredProjects.length === 0 ? (
          // 無資料狀態
          <div className="text-center py-16 bg-gray-50 rounded-lg">
            <p className="text-gray-500 mb-4">沒有找到符合條件的案件</p>
            <Button variant="outline" onClick={() => setFilters({})}>
              清除篩選條件
            </Button>
          </div>
        ) : (
          // 實際資料渲染
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredProjects.map((project) => (
              <ProjectCard
                key={project.id}
                id={project.id}
                title={project.title}
                description={project.description}
                clientName={project.client?.display_name || undefined}
                isAnonymous={project.is_anonymous}
                createdAt={project.created_at}
                budgetMin={project.budget_min || undefined}
                budgetMax={project.budget_max || undefined}
                durationWeeks={project.duration_weeks || undefined}
                skills={project.skills || []}
                status={project.status}
                isFavorited={project.is_favorited}
                isAiGenerated={project.is_ai_generated}
                onFavoriteClick={() => handleFavorite(project.id)}
              />
            ))}
          </div>
        )}
      </div>

      {/* 分頁按鈕 */}
      {!isLoading && hasMore && (
        <div className="flex justify-center mt-8">
          <Button variant="outline" onClick={loadMore}>
            載入更多案件
          </Button>
        </div>
      )}

      {/* 載入中且非第一頁時的提示 */}
      {isLoading && page > 1 && (
        <div className="flex justify-center mt-4">
          <span className="text-gray-500">載入中...</span>
        </div>
      )}
    </ProjectsLayout>
  );
}