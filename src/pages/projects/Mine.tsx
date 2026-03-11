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
<<<<<<< HEAD
  Sparkles,
} from "lucide-react";
import { format } from "date-fns";
import type { Project, ProjectStatus, BidStatus } from "@/types/projects";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";

// 導入 API Hook
import { listProjects } from "@/hooks/useProjects";
import { useMyQuotes } from "@/hooks/useMyQuotes";

// --- 常數定義 (遵循第三份檔案的標籤名稱) ---
const clientStatusTabs: { value: ProjectStatus | "all"; label: string }[] = [
  { value: "all", label: "全部" },
  { value: "draft", label: "草稿" },
  { value: "matching", label: "配對中" },
  { value: "in_progress", label: "進行中" },
  { value: "pending_completion", label: "結案確認中" },
  { value: "completed", label: "已結案" },
];

const freelancerStatusTabs: { value: BidStatus | "all" | "completed"; label: string }[] = [
  { value: "all", label: "全部" },
  { value: "pending", label: "待審核" },
  { value: "shortlisted", label: "入選" },
  { value: "accepted", label: "已選定" },
  { value: "completed", label: "已結案" },
  { value: "rejected", label: "已拒絕" },
];

=======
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

>>>>>>> origin/trustcase_dev_v2
const CARD_LINK_CLASS =
  "group block relative border border-border rounded-lg p-5 bg-card transition-all duration-200 hover:bg-muted/40 hover:border-primary/30 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30";

export default function ProjectsMine() {
  const { toast } = useToast();
  const { profile, isLoading: authLoading } = useAuth(true);

<<<<<<< HEAD
  // 狀態管理
  const [activeClientTab, setActiveClientTab] = useState<ProjectStatus | "all">("all");
  const [activeFreelancerTab, setActiveFreelancerTab] = useState<BidStatus | "all" | "completed">("all");
  const [page, setPage] = useState(1);

  // 身份判斷：依照後端 deps.py 的 IdentityType (小寫)
  // CLIENT 和 HYBRID 都可進 client 視角；FREELANCER 和 HYBRID 可進 freelancer 視角
  const role = profile?.role as string | undefined;
  const isClient = role === "client" || role === "hybrid";
  const isFreelancer = role === "freelancer" || role === "hybrid";

  // 呼叫 API：客主視角 → 只抓自己發布的案件 (client_id 過濾)
  // authLoading 期間 profile.id 尚無值，等它有值後才帶 client_id，避免發出無效的全量查詢
  const { projects: rawProjects, loading: apiLoading, hasMore } = listProjects(
    !authLoading && profile?.id ? { client_id: profile.id, page, page_size: 20 } : undefined
  );

  const loadMore = () => {
    if (!apiLoading && hasMore) {
      setPage((prev) => prev + 1);
    }
  };
  // 呼叫 API：接案者視角 → 自己的投標（非接案者帳號會靜默忽略 403）
  const { quotes: freelancerBids, loading: bidsLoading } = useMyQuotes({ skip: !isFreelancer });

=======
  const [activeClientTab, setActiveClientTab] = useState<ProjectStatus | "all">("all");

  // 2. 呼叫 API：這次我們不傳 status 參數給 Hook，改為抓取該案主「全部」案件
  // 這樣我們才能在前端計算出各個狀態的數量統計
  const { projects: allProjects, loading: apiLoading } = listProjects();

  const isClient = profile?.role === "client";
>>>>>>> origin/trustcase_dev_v2
  const isLoading = authLoading || apiLoading;

  useEffect(() => {
    document.title = isClient ? "我的案件 - TrustCase" : "我的投標 - TrustCase";
  }, [isClient]);

<<<<<<< HEAD
  // --- 核心邏輯：依照第三份檔案進行狀態映射 (Transformation) ---
  const projects = useMemo(() => {
    const items = Array.isArray(rawProjects) ? rawProjects : [];
    return items.map((p: any) => ({
      ...p,
      // 後端 published/negotiating → 前端 matching，active → in_progress，其餘保留原值
      status: p.status === 'published' ? 'matching' :
        p.status === 'negotiating' ? 'matching' :
          p.status === 'active' ? 'in_progress' : p.status
    })) as Project[];
  }, [rawProjects]);

  // --- 計算狀態數量 (基於轉換後的狀態) ---
  const getProjectStatusCount = (status: ProjectStatus | "all") => {
    if (status === "all") return projects.length;
    return projects.filter((p) => p.status === status).length;
  };

  // --- 前端篩選 ---
  const filteredProjects = useMemo(() => {
    return activeClientTab === "all"
      ? projects
      : projects.filter((p) => p.status === activeClientTab);
  }, [projects, activeClientTab]);

  const filteredBids = useMemo(() => {
    if (activeFreelancerTab === "all") return freelancerBids;
    if (activeFreelancerTab === "pending") {
      return freelancerBids.filter(b => b.status === 'submitted' || b.status === 'viewed' || b.status === 'pending');
    }
    if (activeFreelancerTab === "completed") {
      return freelancerBids.filter(b => b.status === 'accepted' && b.project?.status === 'completed');
    }
    // 已選定 tab：排除已結案的專案
    if (activeFreelancerTab === "accepted") {
      return freelancerBids.filter(b => b.status === 'accepted' && b.project?.status !== 'completed');
    }
    return freelancerBids.filter((b) => b.status === activeFreelancerTab);
  }, [freelancerBids, activeFreelancerTab]);

  const getBidStatusCount = (status: BidStatus | "all" | "completed") => {
    if (status === "all") return freelancerBids.length;
    if (status === "pending") {
      return freelancerBids.filter(b => b.status === 'submitted' || b.status === 'viewed' || b.status === 'pending').length;
    }
    if (status === "completed") {
      return freelancerBids.filter(b => b.status === 'accepted' && b.project?.status === 'completed').length;
    }
    if (status === "accepted") {
      return freelancerBids.filter(b => b.status === 'accepted' && b.project?.status !== 'completed').length;
    }
    return freelancerBids.filter((b) => b.status === status).length;
  };

  // --- 操作處理 ---
  const handlePublish = (id: string) => toast({ title: "案件已發布！" });
  const handleUnlist = (id: string) => toast({ title: "案件已下架" });
  const handleDelete = (id: string) => toast({ title: "案件已刪除" });
=======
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
>>>>>>> origin/trustcase_dev_v2

  if (authLoading) {
    return (
      <ProjectsLayout>
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="border border-border rounded-lg p-5">
<<<<<<< HEAD
              <Skeleton className="h-5 w-16 mb-3" />
              <Skeleton className="h-6 w-3/4 mb-2" />
              <Skeleton className="h-4 w-1/2" />
=======
              <Skeleton className="h-20 w-full" />
>>>>>>> origin/trustcase_dev_v2
            </div>
          ))}
        </div>
      </ProjectsLayout>
    );
  }

<<<<<<< HEAD
  // ==================== 案主視角 (CLIENT VIEW) ====================
=======
>>>>>>> origin/trustcase_dev_v2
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
<<<<<<< HEAD
                <Badge variant="secondary" className="ml-2 text-xs">
                  {getProjectStatusCount(tab.value)}
                </Badge>
=======
                {/* 5. 呈現狀態數量 (如圖 1 所示) */}
                <span className="ml-2 text-xs font-normal text-gray-400">
                  {statusCounts[tab.value] || 0}
                </span>
>>>>>>> origin/trustcase_dev_v2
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
<<<<<<< HEAD
                <p className="text-gray-500 mb-4">
                  {activeClientTab === "all" ? "你還沒有發布任何案件" : `沒有標記為「${clientStatusTabs.find(t => t.value === activeClientTab)?.label}」的案件`}
                </p>
=======
                <p className="text-gray-500 mb-4">目前沒有符合條件的案件</p>
>>>>>>> origin/trustcase_dev_v2
                <Link to="/projects/create">
                  <Button><Plus className="w-4 h-4 mr-2" />發布新案件</Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
<<<<<<< HEAD
                {filteredProjects.map((project) => (
                  <Link key={project.id} to={project.status === "matching" ? `/projects/${project.id}/room/candidates` : `/projects/${project.id}/room`} className={CARD_LINK_CLASS}>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
=======
                {filteredProjects.map((project: Project) => (
                  <Link key={project.id} to={`/projects/${project.id}/room`} className={CARD_LINK_CLASS}>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          {/* 6. 呈現案件狀態標籤 (修復圖 2 空白問題) */}
>>>>>>> origin/trustcase_dev_v2
                          <ProjectStatusBadge status={project.status} />
                          {project.project_type === "team" && (
                            <Badge variant="secondary" className="bg-purple-100 text-purple-700">
                              <Users className="w-3 h-3 mr-1" /> Team
                            </Badge>
                          )}
                        </div>
<<<<<<< HEAD

                        <div className="font-semibold text-lg text-gray-900 group-hover:text-primary mb-1">
                          {project.title}
                        </div>

                        <p className="text-sm text-gray-500 mb-3">
                          發布於 {project.created_at ? format(new Date(project.created_at), "yyyy-MM-dd") : "未知"}
                          {project.status === "matching" && project.bid_count !== undefined && (
                            <> · 已收到 {project.bid_count} 個投標</>
                          )}
                        </p>

                        <div className="flex items-center gap-4 text-sm text-gray-600">
                          <span className="flex items-center gap-1">
                            <DollarSign className="w-4 h-4 text-gray-400" />
                            NT$ {project.budget_min?.toLocaleString()} - {project.budget_max?.toLocaleString()}
=======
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
>>>>>>> origin/trustcase_dev_v2
                          </span>
                          {project.duration_weeks && (
                            <span className="flex items-center gap-1">
                              <Calendar className="w-4 h-4 text-gray-400" />
                              {project.duration_weeks} 週
                            </span>
                          )}
                        </div>
                      </div>
<<<<<<< HEAD

=======
>>>>>>> origin/trustcase_dev_v2
                      <div onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon"><MoreVertical className="w-4 h-4" /></Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
<<<<<<< HEAD
                            {project.status === "matching" && (
                              <DropdownMenuItem asChild>
                                <Link to={`/projects/${project.id}/room/candidates`}><Eye className="w-4 h-4 mr-2" />查看投標</Link>
                              </DropdownMenuItem>
                            )}
                            <DropdownMenuItem asChild>
                              <Link to={`/projects/${project.id}/room`}><ArrowUpFromLine className="w-4 h-4 mr-2" />進入專案房間</Link>
                            </DropdownMenuItem>
                            {(project.status === "draft" || project.status === "matching") && (
                              <DropdownMenuItem asChild>
                                <Link to={`/projects/create?edit=${project.id}`}><Edit className="w-4 h-4 mr-2" />編輯</Link>
                              </DropdownMenuItem>
                            )}
                            {project.status === "draft" && (
                              <DropdownMenuItem onClick={() => handleDelete(project.id)} className="text-red-600">
                                <Trash2 className="w-4 h-4 mr-2" />刪除
                              </DropdownMenuItem>
                            )}
=======
                            <DropdownMenuItem asChild>
                              <Link to={`/projects/${project.id}/room`}>進入專案房間</Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleUnlist(project.id)}>下架案件</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleDelete(project.id)} className="text-red-600">刪除案件</DropdownMenuItem>
>>>>>>> origin/trustcase_dev_v2
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </div>
<<<<<<< HEAD

                    {/* ✅ 右下角 AI 推薦標籤 (遵循第三份檔案) */}
                    {project.is_ai_generated && (
                      <div className="absolute bottom-4 right-5 flex items-center gap-1 px-2 py-1 bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-100 rounded-lg shadow-sm">
                        <Sparkles className="w-3 h-3 text-purple-600" />
                        <span className="text-[11px] font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600">
                          AI 推薦
                        </span>
                      </div>
                    )}
=======
>>>>>>> origin/trustcase_dev_v2
                  </Link>
                ))}
              </div>
            )}
<<<<<<< HEAD

            {/* 載入更多 */}
            {!apiLoading && hasMore && (
              <div className="flex justify-center mt-6">
                <Button variant="outline" onClick={loadMore}>載入更多案件</Button>
              </div>
            )}
            {apiLoading && page > 1 && (
              <div className="flex justify-center mt-4">
                <span className="text-gray-500">載入中...</span>
              </div>
            )}
=======
>>>>>>> origin/trustcase_dev_v2
          </TabsContent>
        </Tabs>
      </ProjectsLayout>
    );
  }

<<<<<<< HEAD
  // ==================== 接案者視感 (FREELANCER VIEW) ====================
  return (
    <ProjectsLayout
      title="我的投標"
      subtitle="查看你的投標紀錄與狀態"
      actions={
        <Link to="/projects/browse">
          <Button variant="outline"><FileText className="w-4 h-4 mr-2" />瀏覽案件</Button>
        </Link>
      }
    >
      <Tabs value={activeFreelancerTab} onValueChange={(v) => setActiveFreelancerTab(v as any)}>
        <TabsList className="mb-6">
          {freelancerStatusTabs.map((tab) => (
            <TabsTrigger key={tab.value} value={tab.value}>
              {tab.label}
              <Badge variant="secondary" className="ml-2 text-xs">
                {getBidStatusCount(tab.value)}
              </Badge>
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value={activeFreelancerTab}>
          {isLoading ? (
            <div className="space-y-4">
              {[1, 2].map((i) => (
                <div key={i} className="border border-border rounded-lg p-5">
                  <Skeleton className="h-6 w-3/4 mb-2" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
              ))}
            </div>
          ) : filteredBids.length === 0 ? (
            <div className="text-center py-16 bg-gray-50 rounded-lg">
              <FileText className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 mb-4">
                {activeFreelancerTab === "all" ? "你還沒有任何投標紀錄" : `沒有標記為「${freelancerStatusTabs.find(t => t.value === activeFreelancerTab)?.label}」的投標`}
              </p>
              <Link to="/projects/browse">
                <Button><FileText className="w-4 h-4 mr-2" />前往瀏覽案件</Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredBids.map((bid) => (
                <Link key={bid.id} to={bid.status === 'accepted' ? `/projects/${bid.project_id}/room` : `/projects/${bid.project_id}`} className={CARD_LINK_CLASS}>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        {bid.status === 'accepted' && bid.project?.status === 'completed' ? (
                          <ProjectStatusBadge status={"completed" as any} />
                        ) : (
                          <BidStatusBadge status={bid.status} />
                        )}
                        {bid.project?.project_type === "team" && (
                          <Badge variant="secondary" className="bg-purple-100 text-purple-700">
                            <Users className="w-3 h-3 mr-1" /> Team
                          </Badge>
                        )}
                      </div>

                      <div className="font-semibold text-lg text-gray-900 group-hover:text-primary mb-1">
                        {bid.project?.title || "未知專案"}
                      </div>

                      <p className="text-sm text-gray-500 mb-3 line-clamp-2">
                        {bid.proposal_summary}
                      </p>

                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        <span className="flex items-center gap-1">
                          <DollarSign className="w-4 h-4 text-gray-400" />
                          NT$ {bid.proposed_amount?.toLocaleString()}
                        </span>
                        {bid.proposed_duration_weeks && (
                          <span className="flex items-center gap-1">
                            <Calendar className="w-4 h-4 text-gray-400" />
                            {bid.proposed_duration_weeks} 週
                          </span>
                        )}
                        <span className="flex items-center gap-1">
                          <Clock className="w-4 h-4 text-gray-400" />
                          投標於 {bid.created_at ? format(new Date(bid.created_at), "yyyy-MM-dd") : "未知"}
                        </span>
                      </div>
                    </div>

                    <div onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon"><MoreVertical className="w-4 h-4" /></Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem asChild>
                            <Link to={`/projects/${bid.project_id}/detail`}><Eye className="w-4 h-4 mr-2" />查看案件詳情</Link>
                          </DropdownMenuItem>
                          {bid.status === 'accepted' && (
                            <DropdownMenuItem asChild>
                              <Link to={`/projects/${bid.project_id}/room`}><ArrowUpFromLine className="w-4 h-4 mr-2" />進入專案房間</Link>
                            </DropdownMenuItem>
                          )}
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
=======
  // Freelancer 視角 (保持原樣或依此類推)
  return (
    <ProjectsLayout title="我的投標" subtitle="查看你的投標紀錄與狀態">
      <div className="text-center py-16">
        <p className="text-gray-500">投標管理功能串接中</p>
      </div>
>>>>>>> origin/trustcase_dev_v2
    </ProjectsLayout>
  );
}