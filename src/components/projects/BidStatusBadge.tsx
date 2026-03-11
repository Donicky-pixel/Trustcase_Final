import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { BidStatus } from "@/types/projects";
import { bidStatusLabels } from "@/types/projects";

interface BidStatusBadgeProps {
  status: BidStatus;
  className?: string;
}

const statusStyles: Record<BidStatus, string> = {
  pending: "bg-amber-100 text-amber-700 border-amber-200",
<<<<<<< HEAD
  submitted: "bg-amber-50 text-amber-600 border-amber-100",
  viewed: "bg-indigo-50 text-indigo-600 border-indigo-100",
=======
>>>>>>> origin/trustcase_dev_v2
  shortlisted: "bg-blue-100 text-blue-700 border-blue-200",
  accepted: "bg-green-100 text-green-700 border-green-200",
  rejected: "bg-red-100 text-red-700 border-red-200",
  withdrawn: "bg-gray-100 text-gray-700 border-gray-200",
};

export function BidStatusBadge({ status, className }: BidStatusBadgeProps) {
  return (
    <Badge
      variant="outline"
      className={cn(statusStyles[status], className)}
    >
      {bidStatusLabels[status]}
    </Badge>
  );
}
