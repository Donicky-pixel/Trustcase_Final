import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { ProjectStatus } from "@/types/projects";
import { projectStatusLabels } from "@/types/projects";
import {
  FileText,
  Users,
  Clock,
  CheckCircle,
  XCircle,
  HelpCircle
} from "lucide-react";

interface ProjectStatusBadgeProps {
  status: ProjectStatus;
  className?: string;
}

const statusConfig = {
  DRAFT: { label: "草稿", className: "bg-gray-100 text-gray-700", icon: FileText },
  PUBLISHED: { label: "配對中", className: "bg-blue-100 text-blue-700", icon: Users },
<<<<<<< HEAD
  MATCHING: { label: "配對中", className: "bg-blue-100 text-blue-700", icon: Users },
  NEGOTIATING: { label: "談判中", className: "bg-indigo-100 text-indigo-700", icon: Users },
  ACTIVE: { label: "進行中", className: "bg-green-100 text-green-700", icon: Clock },
  PENDING_COMPLETION: { label: "結案確認中", className: "bg-amber-100 text-amber-700", icon: Clock },
=======
  ACTIVE: { label: "進行中", className: "bg-green-100 text-green-700", icon: Clock },
>>>>>>> origin/trustcase_dev_v2
  COMPLETED: { label: "已完成", className: "bg-purple-100 text-purple-700", icon: CheckCircle },
  CANCELLED: { label: "已取消", className: "bg-red-100 text-red-700", icon: XCircle },
};

export function ProjectStatusBadge({ status, className }: ProjectStatusBadgeProps) {
  // ❌ 原本可能出錯的地方：直接用 status 當 key 且沒處理大小寫
  // 💡 修正 3：強制轉大寫並增加空值保護
  const upperStatus = (status || "").toUpperCase() as keyof typeof statusConfig;

  // 💡 修正 4：如果找不到狀態，給予預設的 HelpCircle 圖示，防止頁面崩潰
  const config = statusConfig[upperStatus] || {
    label: status,
    className: "bg-gray-50 text-gray-500",
    icon: HelpCircle
  };

  const Icon = config.icon;

  return (
    <Badge
      variant="outline"
      className={cn("flex items-center gap-1.5 px-2 py-0.5 font-medium", config.className, className)}
    >
      {/* 💡 修正 5：確保 Icon 元件存在才渲染 */}
      <Icon className="w-3.5 h-3.5" />
      {config.label}
    </Badge>
  );
}

// const statusStyles: Record<ProjectStatus, string> = {
//   draft: "bg-gray-100 text-gray-700 border-gray-200",
//   matching: "bg-primary-100 text-primary-700 border-primary-200",
//   in_progress: "bg-blue-100 text-blue-700 border-blue-200",
//   completed: "bg-green-100 text-green-700 border-green-200",
//   cancelled: "bg-red-100 text-red-700 border-red-200",
// };


// export function ProjectStatusBadge({ status, className }: ProjectStatusBadgeProps) {
//   return (
//     <Badge
//       variant="outline"
//       className={cn(statusStyles[status], className)}
//     >
//       {projectStatusLabels[status]}
//     </Badge>
//   );
// }



