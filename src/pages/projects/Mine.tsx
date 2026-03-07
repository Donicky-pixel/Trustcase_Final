import { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { ProjectsLayout } from "@/components/projects/ProjectsLayout";
import { ProjectStatusBadge } from "@/components/projects/ProjectStatusBadge";
import { BidStatusBadge } from "@/components/projects/BidStatusBadge";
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
  FileText,
  Clock,
  Sparkles, // ✅ 新增圖示
} from "lucide-react";
import { format } from "date-fns";
import type { Project, ProjectStatus, Bid, BidStatus } from "@/types/projects";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";

// 1. 導入串接 API 的 Hook
import { listProjects } from "@/hooks/useProjects";

// 定義與後端一致的狀態 Tab (對應圖 1)
const clientStatusTabs: { value: ProjectStatus | "all"; label: string }[] = [
  { value: "all", label: "全部" },
  { value: "draft", label: "草稿" },
  { value: "matching", label: "配對中" },   // 修正：從 "published" 改回 "matching"
  { value: "in_progress", label: "進行中" }, // 修正：從 "active" 改回 "in_progress"
  { value: "completed", label: "已結案" },
];

const CARD_LINK_CLASS =
  "group block relative border border-border rounded-lg p-5 bg-card transition-all duration-200 hover:bg-muted/40 hover:border-primary/30 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30";

export default function ProjectsMine() {
  const { toast } = useToast();
  const { profile, isLoading: authLoading } = useAuth(true);

  const [activeClientTab, setActiveClientTab] = useState<ProjectStatus | "all">("all");

  // 2. 呼叫 API：這次我們不傳 status 參數給 Hook，改為抓取該案主「全部」案件
  // 這樣我們才能在前端計算出各個狀態的數量統計
  const { projects: allProjects, loading: apiLoading } = listProjects();

  const isClient = profile?.role === "client";
  const isLoading = authLoading || apiLoading;

  useEffect(() => {
    document.title = isClient ? "我的案件 - TrustCase" : "我的投標 - TrustCase";
  }, [isClient]);

  // 3. 計算各狀態的數量 (對應圖 1 紅色框框處)
  const statusCounts = useMemo(() => {

    const projectsArray = Array.isArray(allProjects) ? allProjects : [];

    const counts: Record<string, number> = { all: projectsArray.length };

    projectsArray.forEach((p: Project) => {
      if (!p.status) return;
      // 💡 修正：將後端狀態 (大寫) 轉為小寫存入，確保跟前端 Tab 匹配
      const statusKey = p.status.toLowerCase();
      counts[statusKey] = (counts[statusKey] || 0) + 1;
    });

    // 💡 修正：手動橋接「前端 Tab 標籤」與「後端狀態值」的數量顯示
    counts['matching'] = counts['published'] || 0;
    counts['in_progress'] = counts['active'] || 0;

    return counts;
  }, [allProjects]);


  // 4. 根據當前 Tab 進行前端篩選
  const filteredProjects = useMemo(() => {
    // 💡 修正：增加 Array.isArray 檢查，防止白屏
    const projectsArray = Array.isArray(allProjects) ? allProjects : [];

    if (activeClientTab === "all") return projectsArray;

    return projectsArray.filter((p: Project) => {
      if (!p.status) return false;
      const s = p.status.toLowerCase();

      // 💡 修正：當 User 點擊「配對中」Tab (matching)，我們要過濾出後端狀態為 "published" 的案子
      if (activeClientTab === "matching") return s === "published";

      // 💡 修正：當 User 點擊「進行中」Tab (in_progress)，我們要過濾出後端狀態為 "active" 的案子
      if (activeClientTab === "in_progress") return s === "active";

      return s === activeClientTab;
    });

  }, [allProjects, activeClientTab]);

  // --- 操作邏輯 (保持不變) ---
  const handleUnlist = (id: string) => toast({ title: "案件下架功能開發中" });
  const handleDelete = (id: string) => toast({ title: "案件刪除功能開發中" });

  if (authLoading) {
    return (
      <ProjectsLayout>
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="border border-border rounded-lg p-5">
              <Skeleton className="h-20 w-full" />
            </div>
          ))}
        </div>
      </ProjectsLayout>
    );
  }

  if (isClient) {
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
        <Tabs value={activeClientTab} onValueChange={(v) => setActiveClientTab(v as any)}>
          <TabsList className="mb-6">
            {clientStatusTabs.map((tab) => (
              <TabsTrigger key={tab.value} value={tab.value}>
                {tab.label}
                {/* 5. 呈現狀態數量 (如圖 1 所示) */}
                <span className="ml-2 text-xs font-normal text-gray-400">
                  {statusCounts[tab.value] || 0}
                </span>
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value={activeClientTab}>
            {isLoading ? (
              <div className="space-y-4">
                {[1, 2].map((i) => (
                  <div key={i} className="border border-border rounded-lg p-5">
                    <Skeleton className="h-6 w-3/4 mb-2" />
                    <Skeleton className="h-4 w-1/2" />
                  </div>
                ))}
              </div>
            ) : filteredProjects.length === 0 ? (
              <div className="text-center py-16 bg-gray-50 rounded-lg">
                <p className="text-gray-500 mb-4">目前沒有符合條件的案件</p>
                <Link to="/projects/create">
                  <Button><Plus className="w-4 h-4 mr-2" />發布新案件</Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredProjects.map((project: Project) => (
                  <Link key={project.id} to={`/projects/${project.id}/room`} className={CARD_LINK_CLASS}>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          {/* 6. 呈現案件狀態標籤 (修復圖 2 空白問題) */}
                          <ProjectStatusBadge status={project.status} />
                          {project.project_type === "team" && (
                            <Badge variant="secondary" className="bg-purple-100 text-purple-700">
                              <Users className="w-3 h-3 mr-1" /> Team
                            </Badge>
                          )}
                        </div>
                        <div className="font-semibold text-lg text-gray-900 group-hover:text-primary mb-1">
                          {project.title}
                        </div>
                        <p className="text-sm text-gray-500 mb-3">
                          發布於 {project.created_at ? format(new Date(project.created_at), "yyyy-MM-dd") : "未知日期"}
                          {project.bid_count !== undefined && ` · 已收到 ${project.bid_count} 個投標`}
                        </p>
                        <div className="flex items-center gap-4 text-sm text-gray-600">
                          <span className="flex items-center gap-1">
                            <DollarSign className="w-4 h-4 text-gray-400" />
                            NT$ {project.budget_min?.toLocaleString() || "-"} - {project.budget_max?.toLocaleString() || "-"}
                          </span>
                          {project.duration_weeks && (
                            <span className="flex items-center gap-1">
                              <Calendar className="w-4 h-4 text-gray-400" />
                              {project.duration_weeks} 週
                            </span>
                          )}
                        </div>
                      </div>
                      <div onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon"><MoreVertical className="w-4 h-4" /></Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem asChild>
                              <Link to={`/projects/${project.id}/room`}>進入專案房間</Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleUnlist(project.id)}>下架案件</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleDelete(project.id)} className="text-red-600">刪除案件</DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </ProjectsLayout>
    );
  }

  // Freelancer 視角 (保持原樣或依此類推)
  return (
    <ProjectsLayout title="我的投標" subtitle="查看你的投標紀錄與狀態">
      <div className="text-center py-16">
        <p className="text-gray-500">投標管理功能串接中</p>
      </div>
    </ProjectsLayout>
  );
}