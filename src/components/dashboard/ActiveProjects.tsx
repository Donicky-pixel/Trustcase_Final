import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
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

  if (projects.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">進行中案件</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <p className="text-gray-500 mb-4">目前沒有進行中的案件</p>
            <Link
              to="/projects/browse"
              className="text-primary-600 hover:underline"
            >
              瀏覽案件 →
            </Link>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg">進行中案件</CardTitle>
        {mockProjects.length > maxItems && (
          <Link
            to="/projects/mine"
            className="text-sm text-primary-600 hover:underline"
          >
            查看全部 →
          </Link>
        )}
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {projects.map((project) => (
            <Link
              key={project.id}
              to={`/projects/${project.id}/room`}
              className="block border border-border rounded-lg p-4 hover:shadow-md transition-shadow card-hover"
            >
              <div className="flex items-center justify-between mb-3">
                <Badge variant="secondary" className="bg-primary-100 text-primary-700">
                  進行中
                </Badge>
              </div>

              <h4 className="font-medium text-gray-900 mb-1 line-clamp-1">
                {project.title}
              </h4>
              {project.clientName && (
                <p className="text-sm text-gray-500 mb-3">
                  案主：{project.clientName}
                </p>
              )}

              <div className="space-y-2 mb-3">
                <p className="text-sm text-gray-600">
                  目前階段：{project.currentMilestone}
                </p>
                <div className="flex items-center gap-2">
                  <Progress value={project.progress} className="h-2 flex-1" />
                  <span className="text-sm text-gray-500">{project.progress}%</span>
                </div>
              </div>

              <p className="text-sm text-gray-500">
                下一個 Deadline：
                {format(project.nextDeadline, "yyyy-MM-dd", { locale: zhTW })}
              </p>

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
