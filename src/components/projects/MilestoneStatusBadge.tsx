import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { MilestoneStatus } from "@/types/projects";
import { milestoneStatusLabels } from "@/types/projects";

interface MilestoneStatusBadgeProps {
  status: MilestoneStatus;
  className?: string;
}

const statusStyles: Record<MilestoneStatus, string> = {
  pending: "bg-gray-100 text-gray-700 border-gray-200",
  in_progress: "bg-blue-100 text-blue-700 border-blue-200",
  delivered: "bg-amber-100 text-amber-700 border-amber-200",
  revision_requested: "bg-orange-100 text-orange-700 border-orange-200",
  approved: "bg-green-100 text-green-700 border-green-200",
  paid: "bg-emerald-100 text-emerald-700 border-emerald-200",
};

export function MilestoneStatusBadge({ status, className }: MilestoneStatusBadgeProps) {
  return (
    <Badge
      variant="outline"
      className={cn(statusStyles[status], className)}
    >
      {milestoneStatusLabels[status]}
    </Badge>
  );
}
