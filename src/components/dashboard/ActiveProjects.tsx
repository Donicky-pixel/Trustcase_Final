import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
<<<<<<< HEAD
import { Skeleton } from "@/components/ui/skeleton";
import type { ActiveProject } from "@/hooks/useDashboard";

interface ActiveProjectsProps {
  projects: ActiveProject[];
  loading: boolean;
  maxItems?: number;
}

export function ActiveProjects({ projects, loading, maxItems = 3 }: ActiveProjectsProps) {
  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">進行中案件</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-48 w-full rounded-lg" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }
=======
import { format } from "date-fns";
import { zhTW } from "date-fns/locale";

interface Project {
  id: string;
  title: string;
  clientName?: string;
  currentMilestone: string;
  progress: number;
  nextDeadline: Date;
  status: "in_progress";
}

// Mock data
const mockProjects: Project[] = [
  {
    id: "1",
    title: "電商後台管理系統",
    clientName: "TechCorp",
    currentMilestone: "M3 前端開發",
    progress: 70,
    nextDeadline: new Date("2026-02-05"),
    status: "in_progress",
  },
  {
    id: "2",
    title: "企業形象網站",
    clientName: "DesignHub",
    currentMilestone: "M2 設計定稿",
    progress: 45,
    nextDeadline: new Date("2026-02-10"),
    status: "in_progress",
  },
  {
    id: "3",
    title: "行動 APP UI 設計",
    clientName: "StartupX",
    currentMilestone: "M1 需求確認",
    progress: 20,
    nextDeadline: new Date("2026-02-15"),
    status: "in_progress",
  },
];

interface ActiveProjectsProps {
  maxItems?: number;
}

export function ActiveProjects({ maxItems = 3 }: ActiveProjectsProps) {
  const projects = mockProjects.slice(0, maxItems);
>>>>>>> origin/trustcase_dev_v2

  if (projects.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">進行中案件</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <p className="text-gray-500 mb-4">目前沒有進行中的案件</p>
<<<<<<< HEAD
            <Link to="/projects/browse" className="text-primary-600 hover:underline">
=======
            <Link
              to="/projects/browse"
              className="text-primary-600 hover:underline"
            >
>>>>>>> origin/trustcase_dev_v2
              瀏覽案件 →
            </Link>
          </div>
        </CardContent>
      </Card>
    );
  }

<<<<<<< HEAD
  const displayed = projects.slice(0, maxItems);

  const statusLabel: Record<string, string> = {
    active: "進行中",
    pending_completion: "結案確認中",
  };

=======
>>>>>>> origin/trustcase_dev_v2
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg">進行中案件</CardTitle>
<<<<<<< HEAD
        {projects.length > maxItems && (
          <Link to="/projects/mine" className="text-sm text-primary-600 hover:underline">
=======
        {mockProjects.length > maxItems && (
          <Link
            to="/projects/mine"
            className="text-sm text-primary-600 hover:underline"
          >
>>>>>>> origin/trustcase_dev_v2
            查看全部 →
          </Link>
        )}
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
<<<<<<< HEAD
          {displayed.map((project) => (
=======
          {projects.map((project) => (
>>>>>>> origin/trustcase_dev_v2
            <Link
              key={project.id}
              to={`/projects/${project.id}/room`}
              className="block border border-border rounded-lg p-4 hover:shadow-md transition-shadow card-hover"
            >
              <div className="flex items-center justify-between mb-3">
<<<<<<< HEAD
                <Badge variant="secondary" className={
                  project.status === "pending_completion"
                    ? "bg-amber-100 text-amber-700"
                    : "bg-primary-100 text-primary-700"
                }>
                  {statusLabel[project.status] || project.status}
=======
                <Badge variant="secondary" className="bg-primary-100 text-primary-700">
                  進行中
>>>>>>> origin/trustcase_dev_v2
                </Badge>
              </div>

              <h4 className="font-medium text-gray-900 mb-1 line-clamp-1">
                {project.title}
              </h4>
<<<<<<< HEAD

              {project.current_milestone_title && (
                <p className="text-sm text-gray-600 mb-3">
                  目前階段：{project.current_milestone_title}
=======
              {project.clientName && (
                <p className="text-sm text-gray-500 mb-3">
                  案主：{project.clientName}
>>>>>>> origin/trustcase_dev_v2
                </p>
              )}

              <div className="space-y-2 mb-3">
<<<<<<< HEAD
=======
                <p className="text-sm text-gray-600">
                  目前階段：{project.currentMilestone}
                </p>
>>>>>>> origin/trustcase_dev_v2
                <div className="flex items-center gap-2">
                  <Progress value={project.progress} className="h-2 flex-1" />
                  <span className="text-sm text-gray-500">{project.progress}%</span>
                </div>
<<<<<<< HEAD
                <p className="text-xs text-gray-400">
                  {project.completed_milestones}/{project.total_milestones} 里程碑完成
                </p>
              </div>

              {project.next_deadline && (
                <p className="text-sm text-gray-500">
                  下一個截止日：{project.next_deadline}
                </p>
              )}
=======
              </div>

              <p className="text-sm text-gray-500">
                下一個 Deadline：
                {format(project.nextDeadline, "yyyy-MM-dd", { locale: zhTW })}
              </p>
>>>>>>> origin/trustcase_dev_v2

              <div className="flex items-center justify-end mt-4 text-primary-600 text-sm font-medium">
                進入專案 <ArrowRight className="w-4 h-4 ml-1" />
              </div>
            </Link>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
