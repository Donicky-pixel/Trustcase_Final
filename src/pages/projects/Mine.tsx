import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ProjectsLayout } from "@/components/projects/ProjectsLayout";
import { ProjectStatusBadge } from "@/components/projects/ProjectStatusBadge";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Plus,
  MoreVertical,
  Eye,
  Edit,
  Trash2,
  ArrowUpFromLine,
  DollarSign,
  Calendar,
  Users,
} from "lucide-react";
import { format } from "date-fns";
import type { Project, ProjectStatus } from "@/types/projects";
import { useToast } from "@/hooks/use-toast";

// Mock data
const mockMyProjects: Project[] = [
  {
    id: "1",
    title: "電商後台管理系統開發",
    description: "需要開發一個完整的電商後台管理系統...",
    category: "web_development",
    project_type: "team",
    status: "matching",
    client_id: "me",
    budget_min: 80000,
    budget_max: 120000,
    budget_range: "range_30k_100k",
    duration_weeks: 6,
    deadline_at: "2026-03-15",
    skills: ["React", "Node.js", "PostgreSQL"],
    is_anonymous: false,
    created_at: "2026-01-28T10:00:00Z",
    updated_at: "2026-01-28T10:00:00Z",
    bid_count: 5,
  },
  {
    id: "2",
    title: "企業形象網站",
    description: "現代風格的企業形象網站...",
    category: "ui_ux",
    project_type: "solo",
    status: "in_progress",
    client_id: "me",
    budget_min: 30000,
    budget_max: 50000,
    budget_range: "range_30k_100k",
    duration_weeks: 4,
    deadline_at: "2026-02-28",
    skills: ["Figma", "React"],
    is_anonymous: false,
    created_at: "2026-01-15T10:00:00Z",
    updated_at: "2026-01-20T10:00:00Z",
    bid_count: 0,
  },
  {
    id: "3",
    title: "手機 APP 原型設計",
    description: "APP 原型與 UI 設計...",
    category: "ui_ux",
    project_type: "solo",
    status: "draft",
    client_id: "me",
    budget_min: 20000,
    budget_max: 30000,
    budget_range: "range_10k_30k",
    duration_weeks: 2,
    deadline_at: null,
    skills: ["Figma"],
    is_anonymous: true,
    created_at: "2026-01-30T10:00:00Z",
    updated_at: "2026-01-30T10:00:00Z",
    bid_count: 0,
  },
  {
    id: "4",
    title: "資料分析儀表板",
    description: "建立 BI 儀表板...",
    category: "web_development",
    project_type: "solo",
    status: "completed",
    client_id: "me",
    budget_min: 50000,
    budget_max: 70000,
    budget_range: "range_30k_100k",
    duration_weeks: 5,
    deadline_at: "2025-12-31",
    skills: ["React", "D3.js", "Python"],
    is_anonymous: false,
    created_at: "2025-11-01T10:00:00Z",
    updated_at: "2025-12-28T10:00:00Z",
    bid_count: 8,
  },
];

const statusTabs: { value: ProjectStatus | "all"; label: string }[] = [
  { value: "all", label: "全部" },
  { value: "draft", label: "草稿" },
  { value: "matching", label: "配對中" },
  { value: "in_progress", label: "進行中" },
  { value: "completed", label: "已結案" },
];

export default function ProjectsMine() {
  const { toast } = useToast();
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<ProjectStatus | "all">("all");

  useEffect(() => {
    document.title = "我的案件 - TrustCase";
    
    const timer = setTimeout(() => {
      setProjects(mockMyProjects);
      setIsLoading(false);
    }, 500);

    return () => clearTimeout(timer);
  }, []);

  const getStatusCount = (status: ProjectStatus | "all") => {
    if (status === "all") return projects.length;
    return projects.filter((p) => p.status === status).length;
  };

  const filteredProjects =
    activeTab === "all"
      ? projects
      : projects.filter((p) => p.status === activeTab);

  const handlePublish = (id: string) => {
    setProjects((prev) =>
      prev.map((p) => (p.id === id ? { ...p, status: "matching" as ProjectStatus } : p))
    );
    toast({ title: "案件已發布！" });
  };

  const handleDelete = (id: string) => {
    setProjects((prev) => prev.filter((p) => p.id !== id));
    toast({ title: "案件已刪除" });
  };

  const handleUnlist = (id: string) => {
    setProjects((prev) =>
      prev.map((p) => (p.id === id ? { ...p, status: "draft" as ProjectStatus } : p))
    );
    toast({ title: "案件已下架" });
  };

  return (
    <ProjectsLayout
      title="我的案件"
      subtitle="管理你發布的案件"
      actions={
        <Link to="/projects/create">
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            發布新案件
          </Button>
        </Link>
      }
    >
      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as typeof activeTab)}>
        <TabsList className="mb-6">
          {statusTabs.map((tab) => (
            <TabsTrigger key={tab.value} value={tab.value}>
              {tab.label}
              <Badge variant="secondary" className="ml-2 text-xs">
                {getStatusCount(tab.value)}
              </Badge>
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value={activeTab}>
          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="border border-border rounded-lg p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <Skeleton className="h-5 w-16" />
                  </div>
                  <Skeleton className="h-6 w-3/4 mb-2" />
                  <Skeleton className="h-4 w-1/2 mb-4" />
                  <div className="flex gap-4">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-4 w-16" />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredProjects.length === 0 ? (
            <div className="text-center py-16 bg-gray-50 rounded-lg">
              <p className="text-gray-500 mb-4">
                {activeTab === "all"
                  ? "你還沒有發布任何案件"
                  : `沒有${statusTabs.find((t) => t.value === activeTab)?.label}的案件`}
              </p>
              <Link to="/projects/create">
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  發布新案件
                </Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredProjects.map((project) => (
                <div
                  key={project.id}
                  className="border border-border rounded-lg p-5 bg-card hover:shadow-sm transition-shadow"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      {/* Status Badge */}
                      <div className="flex items-center gap-2 mb-2">
                        <ProjectStatusBadge status={project.status} />
                        {project.project_type === "team" && (
                          <Badge variant="secondary" className="bg-purple-100 text-purple-700">
                            <Users className="w-3 h-3 mr-1" />
                            Team
                          </Badge>
                        )}
                      </div>

                      {/* Title */}
                      <Link
                        to={`/projects/${project.id}?from=mine`}
                        className="block font-semibold text-lg text-gray-900 hover:text-primary-600 transition-colors mb-1"
                      >
                        {project.title}
                      </Link>

                      {/* Meta */}
                      <p className="text-sm text-gray-500 mb-3">
                        發布於 {format(new Date(project.created_at), "yyyy-MM-dd")}
                        {project.status === "matching" && project.bid_count !== undefined && (
                          <> · 已收到 {project.bid_count} 個投標</>
                        )}
                      </p>

                      {/* Info */}
                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        <span className="flex items-center gap-1">
                          <DollarSign className="w-4 h-4 text-gray-400" />
                          NT$ {project.budget_min?.toLocaleString()} - {project.budget_max?.toLocaleString()}
                        </span>
                        {project.duration_weeks && (
                          <span className="flex items-center gap-1">
                            <Calendar className="w-4 h-4 text-gray-400" />
                            {project.duration_weeks} 週
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Actions */}
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreVertical className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        {project.status === "matching" && (
                          <DropdownMenuItem asChild>
                            <Link to={`/projects/${project.id}/bids`}>
                              <Eye className="w-4 h-4 mr-2" />
                              查看投標
                            </Link>
                          </DropdownMenuItem>
                        )}
                        {project.status === "in_progress" && (
                          <DropdownMenuItem asChild>
                            <Link to={`/projects/${project.id}/room`}>
                              <ArrowUpFromLine className="w-4 h-4 mr-2" />
                              進入專案房間
                            </Link>
                          </DropdownMenuItem>
                        )}
                        {(project.status === "draft" || project.status === "matching") && (
                          <DropdownMenuItem asChild>
                            <Link to={`/projects/create?edit=${project.id}`}>
                              <Edit className="w-4 h-4 mr-2" />
                              編輯
                            </Link>
                          </DropdownMenuItem>
                        )}
                        {project.status === "draft" && (
                          <DropdownMenuItem onClick={() => handlePublish(project.id)}>
                            <ArrowUpFromLine className="w-4 h-4 mr-2" />
                            發布
                          </DropdownMenuItem>
                        )}
                        {project.status === "matching" && (
                          <DropdownMenuItem onClick={() => handleUnlist(project.id)}>
                            <ArrowUpFromLine className="w-4 h-4 mr-2 rotate-180" />
                            下架
                          </DropdownMenuItem>
                        )}
                        {project.status === "draft" && (
                          <DropdownMenuItem
                            onClick={() => handleDelete(project.id)}
                            className="text-red-600"
                          >
                            <Trash2 className="w-4 h-4 mr-2" />
                            刪除
                          </DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </ProjectsLayout>
  );
}
