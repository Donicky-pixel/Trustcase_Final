import { useState, useEffect } from "react";
import { useParams, Link, useLocation, Outlet } from "react-router-dom";
import { ProjectsLayout } from "@/components/projects/ProjectsLayout";
import { ProjectStatusBadge } from "@/components/projects/ProjectStatusBadge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { Settings, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Project } from "@/types/projects";

// Mock project data
const mockProject: Project = {
  id: "1",
  title: "電商後台管理系統開發",
  description: "",
  category: "web_development",
  project_type: "team",
  status: "in_progress",
  client_id: "client-1",
  budget_min: 100000,
  budget_max: 100000,
  budget_range: "range_100k_300k",
  duration_weeks: 6,
  deadline_at: null,
  skills: [],
  is_anonymous: false,
  created_at: "2026-01-15T10:00:00Z",
  updated_at: "2026-01-28T10:00:00Z",
};

const ROOM_TABS = [
  { value: "overview", label: "總覽", path: "" },
  { value: "milestones", label: "里程碑", path: "/milestones" },
  { value: "messages", label: "討論", path: "/messages" },
  { value: "contract", label: "合約", path: "/contract" },
  { value: "changes", label: "變更", path: "/changes" },
  { value: "settings", label: "設定", path: "/settings" },
];

export default function ProjectRoom() {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const [project, setProject] = useState<Project | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Determine active tab from URL
  const currentPath = location.pathname.replace(`/projects/${id}/room`, "");
  const activeTab = ROOM_TABS.find((t) => t.path === currentPath)?.value || "overview";

  useEffect(() => {
    const timer = setTimeout(() => {
      setProject(mockProject);
      setIsLoading(false);
      document.title = `專案房間 - ${mockProject.title} - TrustCase`;
    }, 500);

    return () => clearTimeout(timer);
  }, [id]);

  if (isLoading) {
    return (
      <ProjectsLayout>
        <div className="space-y-6">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      </ProjectsLayout>
    );
  }

  if (!project) {
    return (
      <ProjectsLayout>
        <div className="text-center py-16">
          <p className="text-gray-500">專案不存在或您沒有權限訪問</p>
          <Link to="/projects/mine" className="text-primary-600 hover:underline mt-4 inline-block">
            返回我的案件
          </Link>
        </div>
      </ProjectsLayout>
    );
  }

  return (
    <ProjectsLayout>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <nav className="flex items-center gap-2 text-sm text-gray-500 mb-2">
            <Link to="/projects/mine" className="hover:text-primary-600">
              我的案件
            </Link>
            <ChevronRight className="w-4 h-4" />
            <span className="text-gray-900">{project.title}</span>
          </nav>
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-bold text-gray-900">{project.title}</h1>
            <ProjectStatusBadge status={project.status} />
          </div>
        </div>
        <Button variant="outline" size="sm">
          <Settings className="w-4 h-4 mr-2" />
          設定
        </Button>
      </div>

      {/* Navigation Tabs */}
      <Tabs value={activeTab} className="mb-6">
        <TabsList>
          {ROOM_TABS.map((tab) => (
            <TabsTrigger key={tab.value} value={tab.value} asChild>
              <Link to={`/projects/${id}/room${tab.path}`}>{tab.label}</Link>
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {/* Content */}
      <Outlet context={{ project }} />
    </ProjectsLayout>
  );
}
