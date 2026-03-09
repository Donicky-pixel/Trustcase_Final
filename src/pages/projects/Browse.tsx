import { useState, useMemo } from "react";
import { ProjectsLayout } from "@/components/projects/ProjectsLayout";
import { ProjectCard } from "@/components/projects/ProjectCard";
import { ProjectFilterBar } from "@/components/projects/ProjectFilterBar";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Sparkles } from "lucide-react";
import type { Project, ProjectFilters } from "@/types/projects";

// 導入你寫好的 Hook
import { listProjects } from "@/hooks/useProjects";

export default function ProjectsBrowse() {
  const [filters, setFilters] = useState<ProjectFilters>({});

  // 1. 呼叫 API Hook 取得後端資料
  // 因為 useProjects.ts 已經處理過 data.items，這裡的 projects 是陣列
  const { projects, loading: isLoading } = listProjects();

  // 2. 處理收藏邏輯
  const handleFavorite = (projectId: string) => {
    console.log("收藏專案 ID:", projectId);
  };

  // 3. 前端篩選邏輯
  const filteredProjects = useMemo(() => {
    // 修正點：直接使用 projects，不需再點出 .items
    const projectList = projects || [];

    return projectList.filter((p: Project) => {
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

  // 為你推薦 (取篩選後的前三筆作為範例)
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
                {...project} // 修正點：將屬性攤開傳入以符合 ProjectCardProps
                onFavorite={handleFavorite}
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
          // 載入中的骨架屏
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
                {...project} // 修正點：將屬性攤開傳入
                onFavorite={handleFavorite}
              />
            ))}
          </div>
        )}
      </div>

      {/* 分頁按鈕暫存區 */}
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