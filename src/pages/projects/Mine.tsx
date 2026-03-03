import { useState, useEffect } from "react";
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
} from "lucide-react";
import { format } from "date-fns";
import type { Project, ProjectStatus, Bid, BidStatus } from "@/types/projects";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";

// ============ Mock data (Client) ============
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

// ============ Mock data (Freelancer) ============
interface BidWithProject extends Bid {
  project?: {
    id: string;
    title: string;
    budget_min: number;
    budget_max: number;
    client_name?: string;
  };
}

const mockMyBids: BidWithProject[] = [
  {
    id: "b1",
    project_id: "proj-1",
    freelancer_id: "me",
    proposed_amount: 95000,
    proposed_duration_weeks: 5,
    proposal_summary: "我有超過 5 年的電商系統開發經驗...",
    portfolio_links: ["https://portfolio.example.com/project1"],
    status: "pending",
    viewed_at: null,
    created_at: "2026-01-29T10:00:00Z",
    updated_at: "2026-01-29T10:00:00Z",
    project: {
      id: "proj-1",
      title: "電商後台管理系統開發",
      budget_min: 80000,
      budget_max: 120000,
      client_name: "TechCorp",
    },
  },
  {
    id: "b2",
    project_id: "proj-2",
    freelancer_id: "me",
    proposed_amount: 45000,
    proposed_duration_weeks: 3,
    proposal_summary: "專精於企業級網站設計...",
    portfolio_links: null,
    status: "shortlisted",
    viewed_at: "2026-01-30T09:00:00Z",
    created_at: "2026-01-28T14:00:00Z",
    updated_at: "2026-01-30T09:00:00Z",
    project: {
      id: "proj-2",
      title: "企業官網設計",
      budget_min: 40000,
      budget_max: 60000,
      client_name: "StartupXYZ",
    },
  },
  {
    id: "b3",
    project_id: "proj-3",
    freelancer_id: "me",
    proposed_amount: 150000,
    proposed_duration_weeks: 8,
    proposal_summary: "專業的 App 開發團隊...",
    portfolio_links: ["https://github.com/example/demo"],
    status: "accepted",
    viewed_at: "2026-01-25T10:00:00Z",
    created_at: "2026-01-20T08:00:00Z",
    updated_at: "2026-01-25T10:00:00Z",
    project: {
      id: "proj-3",
      title: "健身追蹤 App 開發",
      budget_min: 120000,
      budget_max: 180000,
      client_name: "FitnessCo",
    },
  },
  {
    id: "b4",
    project_id: "proj-4",
    freelancer_id: "me",
    proposed_amount: 35000,
    proposed_duration_weeks: 2,
    proposal_summary: "資深 UI 設計師...",
    portfolio_links: null,
    status: "rejected",
    viewed_at: "2026-01-22T16:00:00Z",
    created_at: "2026-01-18T11:00:00Z",
    updated_at: "2026-01-22T18:00:00Z",
    project: {
      id: "proj-4",
      title: "品牌視覺設計",
      budget_min: 30000,
      budget_max: 50000,
      client_name: "DesignStudio",
    },
  },
];

const clientStatusTabs: { value: ProjectStatus | "all"; label: string }[] = [
  { value: "all", label: "全部" },
  { value: "draft", label: "草稿" },
  { value: "matching", label: "配對中" },
  { value: "in_progress", label: "進行中" },
  { value: "completed", label: "已結案" },
];

const freelancerStatusTabs: { value: BidStatus | "all"; label: string }[] = [
  { value: "all", label: "全部" },
  { value: "pending", label: "待審核" },
  { value: "shortlisted", label: "入選" },
  { value: "accepted", label: "已選定" },
  { value: "rejected", label: "已拒絕" },
];

// ✅ 卡片 hover + focus 樣式（單行字串，避免 JSX 被弄壞）
const CARD_LINK_CLASS =
  "group block border border-border rounded-lg p-5 bg-card transition-all duration-200 hover:bg-muted/40 hover:border-primary/30 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30";

export default function ProjectsMine() {
  const { toast } = useToast();
  const { profile, isLoading: authLoading } = useAuth(true);

  const [projects, setProjects] = useState<Project[]>([]);
  const [bids, setBids] = useState<BidWithProject[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [activeClientTab, setActiveClientTab] = useState<ProjectStatus | "all">(
    "all"
  );
  const [activeFreelancerTab, setActiveFreelancerTab] = useState<
    BidStatus | "all"
  >("all");

  const isClient = profile?.role === "client";

  useEffect(() => {
    document.title = isClient ? "我的案件 - TrustCase" : "我的投標 - TrustCase";

    const timer = setTimeout(() => {
      if (isClient) setProjects(mockMyProjects);
      else setBids(mockMyBids);

      setIsLoading(false);
    }, 500);

    return () => clearTimeout(timer);
  }, [isClient]);

  // ---------------- Client ----------------
  const getProjectStatusCount = (status: ProjectStatus | "all") => {
    if (status === "all") return projects.length;
    return projects.filter((p) => p.status === status).length;
  };

  const filteredProjects =
    activeClientTab === "all"
      ? projects
      : projects.filter((p) => p.status === activeClientTab);

  const handlePublish = (id: string) => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === id ? { ...p, status: "matching" as ProjectStatus } : p
      )
    );
    toast({ title: "案件已發布！" });
  };

  const handleDelete = (id: string) => {
    setProjects((prev) => prev.filter((p) => p.id !== id));
    toast({ title: "案件已刪除" });
  };

  const handleUnlist = (id: string) => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === id ? { ...p, status: "draft" as ProjectStatus } : p
      )
    );
    toast({ title: "案件已下架" });
  };

  // ---------------- Freelancer ----------------
  const getBidStatusCount = (status: BidStatus | "all") => {
    if (status === "all") return bids.length;
    return bids.filter((b) => b.status === status).length;
  };

  const filteredBids =
    activeFreelancerTab === "all"
      ? bids
      : bids.filter((b) => b.status === activeFreelancerTab);

  const handleWithdrawBid = (bidId: string) => {
    setBids((prev) => prev.filter((b) => b.id !== bidId));
    toast({ title: "投標已撤回" });
  };

  if (authLoading) {
    return (
      <ProjectsLayout>
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="border border-border rounded-lg p-5">
              <Skeleton className="h-5 w-16 mb-3" />
              <Skeleton className="h-6 w-3/4 mb-2" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          ))}
        </div>
      </ProjectsLayout>
    );
  }

  // ==================== CLIENT VIEW ====================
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
        <Tabs
          value={activeClientTab}
          onValueChange={(v) =>
            setActiveClientTab(v as typeof activeClientTab)
          }
        >
          <TabsList className="mb-6">
            {clientStatusTabs.map((tab) => (
              <TabsTrigger key={tab.value} value={tab.value}>
                {tab.label}
                <Badge variant="secondary" className="ml-2 text-xs">
                  {getProjectStatusCount(tab.value)}
                </Badge>
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value={activeClientTab}>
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
                  {activeClientTab === "all"
                    ? "你還沒有發布任何案件"
                    : `沒有${
                        clientStatusTabs.find((t) => t.value === activeClientTab)
                          ?.label
                      }的案件`}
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
                {filteredProjects.map((project) => {
                  const href = `/projects/${project.id}/room`;

                  return (
                    <Link
                      key={project.id}
                      to={href}
                      className={CARD_LINK_CLASS}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <ProjectStatusBadge status={project.status} />
                            {project.project_type === "team" && (
                              <Badge
                                variant="secondary"
                                className="bg-purple-100 text-purple-700"
                              >
                                <Users className="w-3 h-3 mr-1" />
                                Team
                              </Badge>
                            )}
                          </div>

                          <div className="font-semibold text-lg text-gray-900 transition-colors mb-1 group-hover:text-primary">
                            {project.title}
                          </div>

                          <p className="text-sm text-gray-500 mb-3">
                            發布於{" "}
                            {format(new Date(project.created_at), "yyyy-MM-dd")}
                            {project.status === "matching" &&
                              project.bid_count !== undefined && (
                                <> · 已收到 {project.bid_count} 個投標</>
                              )}
                          </p>

                          <div className="flex items-center gap-4 text-sm text-gray-600">
                            <span className="flex items-center gap-1">
                              <DollarSign className="w-4 h-4 text-gray-400" />
                              NT$ {project.budget_min?.toLocaleString()} -{" "}
                              {project.budget_max?.toLocaleString()}
                            </span>
                            {project.duration_weeks && (
                              <span className="flex items-center gap-1">
                                <Calendar className="w-4 h-4 text-gray-400" />
                                {project.duration_weeks} 週
                              </span>
                            )}
                          </div>
                        </div>

                        {/* DropdownMenu：點擊不觸發外層 Link */}
                        <div
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                          }}
                        >
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={(e) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                }}
                              >
                                <MoreVertical className="w-4 h-4" />
                              </Button>
                            </DropdownMenuTrigger>

                            <DropdownMenuContent
                              align="end"
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                              }}
                            >
                              {project.status === "matching" && (
                                <DropdownMenuItem asChild>
                                  <Link
                                    to={`/projects/${project.id}/bids`}
                                    onClick={(e) => e.stopPropagation()}
                                  >
                                    <Eye className="w-4 h-4 mr-2" />
                                    查看投標
                                  </Link>
                                </DropdownMenuItem>
                              )}

                              {project.status === "in_progress" && (
                                <DropdownMenuItem asChild>
                                  <Link
                                    to={`/projects/${project.id}/room`}
                                    onClick={(e) => e.stopPropagation()}
                                  >
                                    <ArrowUpFromLine className="w-4 h-4 mr-2" />
                                    進入專案房間
                                  </Link>
                                </DropdownMenuItem>
                              )}

                              {(project.status === "draft" ||
                                project.status === "matching") && (
                                <DropdownMenuItem asChild>
                                  <Link
                                    to={`/projects/create?edit=${project.id}`}
                                    onClick={(e) => e.stopPropagation()}
                                  >
                                    <Edit className="w-4 h-4 mr-2" />
                                    編輯
                                  </Link>
                                </DropdownMenuItem>
                              )}

                              {project.status === "draft" && (
                                <DropdownMenuItem
                                  onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    handlePublish(project.id);
                                  }}
                                >
                                  <ArrowUpFromLine className="w-4 h-4 mr-2" />
                                  發布
                                </DropdownMenuItem>
                              )}

                              {project.status === "matching" && (
                                <DropdownMenuItem
                                  onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    handleUnlist(project.id);
                                  }}
                                >
                                  <ArrowUpFromLine className="w-4 h-4 mr-2 rotate-180" />
                                  下架
                                </DropdownMenuItem>
                              )}

                              {project.status === "draft" && (
                                <DropdownMenuItem
                                  onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    handleDelete(project.id);
                                  }}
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
                    </Link>
                  );
                })}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </ProjectsLayout>
    );
  }

  // ==================== FREELANCER VIEW ====================
  return (
    <ProjectsLayout
      title="我的投標"
      subtitle="查看你的投標紀錄與狀態"
      actions={
        <Link to="/projects/browse">
          <Button variant="outline">
            <FileText className="w-4 h-4 mr-2" />
            瀏覽案件
          </Button>
        </Link>
      }
    >
      <Tabs
        value={activeFreelancerTab}
        onValueChange={(v) =>
          setActiveFreelancerTab(v as typeof activeFreelancerTab)
        }
      >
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
          ) : filteredBids.length === 0 ? (
            <div className="text-center py-16 bg-gray-50 rounded-lg">
              <FileText className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 mb-4">
                {activeFreelancerTab === "all"
                  ? "你還沒有投標任何案件"
                  : `沒有${
                      freelancerStatusTabs.find(
                        (t) => t.value === activeFreelancerTab
                      )?.label
                    }的投標`}
              </p>
              <Link to="/projects/browse">
                <Button>
                  <FileText className="w-4 h-4 mr-2" />
                  瀏覽案件
                </Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredBids.map((bid) => {
                const href = `/projects/${bid.project_id}?from=bids`;

                return (
                  <Link key={bid.id} to={href} className={CARD_LINK_CLASS}>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <BidStatusBadge status={bid.status} />
                          {bid.viewed_at && (
                            <Badge variant="outline" className="text-xs">
                              <Eye className="w-3 h-3 mr-1" />
                              已讀
                            </Badge>
                          )}
                        </div>

                        <div className="font-semibold text-lg text-gray-900 transition-colors mb-1 group-hover:text-primary">
                          {bid.project?.title || "案件標題"}
                        </div>

                        <p className="text-sm text-gray-500 mb-3">
                          案主：{bid.project?.client_name || "匿名"} · 投標於{" "}
                          {format(new Date(bid.created_at), "yyyy-MM-dd")}
                        </p>

                        <div className="flex items-center gap-4 text-sm text-gray-600">
                          <span className="flex items-center gap-1">
                            <DollarSign className="w-4 h-4 text-gray-400" />
                            報價 NT$ {bid.proposed_amount.toLocaleString()}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-4 h-4 text-gray-400" />
                            {bid.proposed_duration_weeks} 週
                          </span>
                          {bid.project && (
                            <span className="text-gray-400">
                              預算 NT$ {bid.project.budget_min.toLocaleString()} -{" "}
                              {bid.project.budget_max.toLocaleString()}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* DropdownMenu：點擊不觸發外層 Link */}
                      <div
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                        }}
                      >
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                              }}
                            >
                              <MoreVertical className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>

                          <DropdownMenuContent
                            align="end"
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                            }}
                          >
                            <DropdownMenuItem asChild>
                              <Link
                                to={`/projects/${bid.project_id}`}
                                onClick={(e) => e.stopPropagation()}
                              >
                                <Eye className="w-4 h-4 mr-2" />
                                查看案件
                              </Link>
                            </DropdownMenuItem>

                            {bid.status === "accepted" && (
                              <DropdownMenuItem asChild>
                                <Link
                                  to={`/projects/${bid.project_id}/room`}
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  <ArrowUpFromLine className="w-4 h-4 mr-2" />
                                  進入專案房間
                                </Link>
                              </DropdownMenuItem>
                            )}

                            {bid.status === "pending" && (
                              <>
                                <DropdownMenuItem asChild>
                                  <Link
                                    to={`/projects/${bid.project_id}/bid?edit=${bid.id}`}
                                    onClick={(e) => e.stopPropagation()}
                                  >
                                    <Edit className="w-4 h-4 mr-2" />
                                    編輯投標
                                  </Link>
                                </DropdownMenuItem>

                                <DropdownMenuItem
                                  onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    handleWithdrawBid(bid.id);
                                  }}
                                  className="text-red-600"
                                >
                                  <Trash2 className="w-4 h-4 mr-2" />
                                  撤回投標
                                </DropdownMenuItem>
                              </>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </ProjectsLayout>
  );
}