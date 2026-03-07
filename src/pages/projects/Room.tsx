// src/pages/projects/Room.tsx
import { useState, useEffect } from "react";
import { useParams, Link, useLocation, Outlet } from "react-router-dom";
import { ProjectsLayout } from "@/components/projects/ProjectsLayout";
import { ProjectStatusBadge } from "@/components/projects/ProjectStatusBadge";
import { RoomSidebar } from "@/components/projects/room/RoomSidebar";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { Settings, ArrowLeft, FolderOpen } from "lucide-react";
import type { Project, Milestone } from "@/types/projects";
import { useProjectDetail } from "@/hooks/useProjects";

// ============ 1. 測試假資料 ============
const mockProject: Project = {
  id: "1",
  title: "電商後台管理系統開發",
  description: "需要開發一個完整的電商後台管理系統...",
  category: "web_development",
  project_type: "team",
  status: "in_progress",
  client_id: "client-1",
  budget_min: 100000,
  budget_max: 100000,
  budget_range: "range_100k_300k",
  duration_weeks: 6,
  deadline_at: "2026-04-15",
  skills: ["React", "Node.js", "PostgreSQL"],
  is_anonymous: false,
  is_ai_generated: true,
  created_at: "2026-01-15T10:00:00Z",
  updated_at: "2026-03-04T10:00:00Z",
};

const mockMilestones: Milestone[] = [
  {
    id: "m1",
    project_id: "1",
    title: "需求確認",
    status: "paid",
    percentage: 10,
    amount: 10000,
    order_index: 1,
    deadline_at: "2026-01-20",
    delivered_at: "2026-01-20",
    approved_at: "2026-01-20",
    paid_at: "2026-01-21",
    created_at: "",
    updated_at: "",
    description: "確認功能需求與技術規格",
    estimated_days: 5,
    deliverables: [
      { id: "f1-1", name: "需求規格書_v1.pdf", url: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf", size: "1.2 MB" }
    ]
  },
  {
    id: "m2",
    project_id: "1",
    title: "UI/UX 設計",
    status: "approved",
    percentage: 20,
    amount: 20000,
    order_index: 2,
    deadline_at: "2026-01-30",
    delivered_at: "2026-01-28",
    approved_at: "2026-01-29",
    paid_at: null,
    created_at: "",
    updated_at: "",
    description: "完成頁面設計稿",
    estimated_days: 10,
    // ✅ 這裡有 3 個檔案，會觸發「全部下載」
    deliverables: [
      { id: "f2-1", name: "Figma設計稿_最終版.zip", url: "#", size: "45.8 MB" },
      { id: "f2-2", name: "品牌配色說明.pdf", url: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf", size: "2.1 MB" },
      { id: "f2-3", name: "切圖資源包.zip", url: "#", size: "12.4 MB" }
    ]
  },
  {
    id: "m3",
    project_id: "1",
    title: "前端開發",
    status: "in_progress",
    percentage: 25,
    amount: 25000,
    order_index: 3,
    deadline_at: "2026-02-15",
    delivered_at: null,
    approved_at: null,
    paid_at: null,
    created_at: "",
    updated_at: "",
    description: "React 元件開發",
    estimated_days: 14,
    deliverables: []
  }
];

const mockMembers = [
  { id: "1", user_id: "client-1", display_name: "TechCorp", is_client: true },
  { id: "2", user_id: "freelancer-1", display_name: "王小明", role: "fullstack", is_client: false },
];

// ✅ 補齊完整標籤列表
const ROOM_TABS = [
  { value: "overview", label: "總覽", path: "" },
  { value: "candidates", label: "候選", path: "/candidates" },
  { value: "contract", label: "合約", path: "/contract" },
  { value: "milestones", label: "里程碑", path: "/milestones" },
  { value: "messages", label: "討論", path: "/messages" },
  { value: "media", label: "媒體庫", path: "/media" },
  { value: "changes", label: "變更", path: "/changes" },
  { value: "dispute", label: "爭議", path: "/dispute" },
  { value: "settings", label: "設定", path: "/settings" },
];

export default function ProjectRoom() {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const [project, setProject] = useState<Project | null>(null);
  const [isLoadingMock, setIsLoadingMock] = useState(true);

  // 2. 呼叫真實 API Hook 取得專案詳情
  const { project: apiProject, loading: isApiLoading } = useProjectDetail(id);

  const currentPath = location.pathname.replace(`/projects/${id}/room`, "");
  const activeTab = ROOM_TABS.find((t) => t.path === currentPath)?.value || "overview";

  useEffect(() => {
    const timer = setTimeout(() => {
      setProject(mockProject);
      setIsLoadingMock(false);
    }, 500);
    return () => clearTimeout(timer);
  }, [id]);

  // 3. 處理同步邏輯：建立一個「混合版」的專案物件
  // 這個物件包含 mock 的所有欄位，但標題會優先使用 API 抓到的真實名稱
  const displayProject = project ? {
    ...project,
    title: apiProject?.title || project.title
  } : null;

  useEffect(() => {
    if (displayProject) {
      document.title = `專案房間 - ${displayProject.title} - TrustCase`;
    }
  }, [displayProject]);

  if (isLoadingMock || isApiLoading) {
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

  if (!displayProject) {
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
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <Button variant="ghost" size="sm" asChild className="gap-1 text-gray-500 mb-2">
            <Link to="/projects/mine"><ArrowLeft className="w-4 h-4" /> 返回我的案件</Link>
          </Button>
          <div className="flex items-center gap-3">
            {/* 顯示真實名稱 */}
            <h1 className="text-xl font-bold text-gray-900">
              {displayProject.title}
            </h1>
            <ProjectStatusBadge status={displayProject.status} />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" asChild><Link to={`/projects/${id}/room/media`}><FolderOpen className="w-4 h-4 mr-2" />媒體庫</Link></Button>
          <Button variant="outline" size="sm" asChild><Link to={`/projects/${id}/room/settings`}><Settings className="w-4 h-4 mr-2" />設定</Link></Button>
        </div>
      </div>

      <Tabs value={activeTab} className="mb-6">
        <TabsList className="bg-transparent border-b w-full justify-start rounded-none h-auto flex-wrap gap-1">
          {ROOM_TABS.map((tab) => {
            if (tab.value === "candidates" && displayProject.status !== "matching") {
              return null;
            }
            return (
              <TabsTrigger
                key={tab.value}
                value={tab.value}
                asChild
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent shadow-none px-4 py-2"
              >
                <Link to={`/projects/${id}/room${tab.path}`}>{tab.label}</Link>
              </TabsTrigger>
            );
          })}
        </TabsList>
      </Tabs>

      <div className="flex gap-6">
        {/* 透過傳入 displayProject 成功替換 Sidebar 內的名稱 */}
        <RoomSidebar
          project={displayProject}
          milestones={mockMilestones}
          members={mockMembers}
        />

        <main className="flex-1 min-w-0">
          <Outlet context={{ project: displayProject, milestones: mockMilestones }} />
        </main>
      </div>
    </ProjectsLayout>
  );
}