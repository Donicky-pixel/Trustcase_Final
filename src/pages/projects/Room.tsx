// src/pages/projects/Room.tsx
import { useEffect, useState } from "react";
import { useParams, Link, useLocation, Outlet } from "react-router-dom";
import { ProjectsLayout } from "@/components/projects/ProjectsLayout";
import { ProjectStatusBadge } from "@/components/projects/ProjectStatusBadge";
import { RoomSidebar } from "@/components/projects/room/RoomSidebar";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { Settings, ArrowLeft, FolderOpen } from "lucide-react";
import { useProjectDetail } from "@/hooks/useProjects";
import api from "@/lib/axios";
import type { Milestone } from "@/types/projects";

// ============ 標籤列表 ============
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

  // 使用真實 API hook (透過 axios 帶 Clerk token)
  const { project, loading, error } = useProjectDetail(id);
  const [milestones, setMilestones] = useState<Milestone[]>([]);

  // 取得里程碑資料
  const fetchMilestones = (signal?: AbortSignal) => {
    if (!id) return;
    api.get(`/projects/${id}/milestones`, { signal })
      .then((res) => setMilestones(Array.isArray(res.data) ? res.data : []))
      .catch((err) => {
        if (err?.code !== "ERR_CANCELED") setMilestones([]);
      });
  };

  useEffect(() => {
    const controller = new AbortController();
    fetchMilestones(controller.signal);
    return () => controller.abort();
  }, [id]);

  const currentPath = location.pathname.replace(`/projects/${id}/room`, "");
  const activeTab = ROOM_TABS.find((t) => t.path === currentPath)?.value || "overview";

  useEffect(() => {
    if (project) {
      document.title = `專案房間 - ${project.title} - TrustCase`;
    }
  }, [project]);

  // Loading 狀態
  if (loading) {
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

  // 錯誤或查無資料
  if (error || !project) {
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
            <h1 className="text-xl font-bold text-gray-900">{project.title}</h1>
            <ProjectStatusBadge status={project.status} />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" asChild>
            <Link to={`/projects/${id}/room/media`}><FolderOpen className="w-4 h-4 mr-2" />媒體庫</Link>
          </Button>
          <Button variant="outline" size="sm" asChild>
            <Link to={`/projects/${id}/room/settings`}><Settings className="w-4 h-4 mr-2" />設定</Link>
          </Button>
        </div>
      </div>

      {/* 草稿狀態提示 */}
      {project.status === "draft" && (
        <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-lg flex items-center justify-between">
          <div>
            <p className="font-medium text-amber-800">此案件尚未發布</p>
            <p className="text-sm text-amber-600 mt-1">請完善案件資訊後發布，讓接案者看到您的需求。</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" asChild>
              <Link to={`/projects/create?edit=${id}`}>編輯案件</Link>
            </Button>
            <Button size="sm" className="bg-amber-600 hover:bg-amber-700" onClick={async () => {
              try {
                await api.post(`/projects/${id}/publish`);
                window.location.reload();
              } catch (err: any) {
                alert(err.response?.data?.detail || "發布失敗");
              }
            }}>
              發布案件
            </Button>
          </div>
        </div>
      )}

      <Tabs value={activeTab} className="mb-6">
        <TabsList className="bg-transparent border-b w-full justify-start rounded-none h-auto flex-wrap gap-1">
          {ROOM_TABS.map((tab) => {
            // candidates tab：配對中或談判中時都要顯示
            if (tab.value === "candidates" && !["published", "matching", "negotiating"].includes(project.status)) {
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
        <RoomSidebar
          project={project}
          milestones={milestones}
          members={[]}
        />

        <main className="flex-1 min-w-0">
          <Outlet context={{ project, milestones, refreshMilestones: fetchMilestones }} />
        </main>
      </div>
    </ProjectsLayout>
  );
}