import { cn } from "@/lib/utils";
import type { Milestone } from "@/types/projects";
import { Check, Circle, Loader2 } from "lucide-react";

interface MilestoneTimelineProps {
  milestones: Milestone[];
  compact?: boolean;
}

export function MilestoneTimeline({ milestones, compact = false }: MilestoneTimelineProps) {
  const sortedMilestones = [...milestones].sort((a, b) => a.order_index - b.order_index);

  const getStatusIcon = (status: Milestone["status"]) => {
    switch (status) {
      case "paid":
      case "approved":
        return <Check className="w-3 h-3 text-white" />;
      case "in_progress":
      case "delivered":
      case "revision_requested":
        return <Loader2 className="w-3 h-3 text-white animate-spin" />;
      default:
        return null;
    }
  };

  const getStatusColor = (status: Milestone["status"]) => {
    switch (status) {
      case "paid":
      case "approved":
        return "bg-green-500 border-green-500";
      case "in_progress":
      case "delivered":
        return "bg-primary-600 border-primary-600";
      case "revision_requested":
        return "bg-amber-500 border-amber-500";
      default:
        return "bg-white border-gray-300";
    }
  };

  const getStatusLabel = (status: Milestone["status"]) => {
    switch (status) {
      case "paid":
      case "approved":
        return "完成";
      case "in_progress":
        return "進行中";
      case "delivered":
        return "待驗收";
      case "revision_requested":
        return "需修改";
      default:
        return "待開始";
    }
  };

  return (
    <div className={cn("flex items-center", compact ? "gap-1" : "gap-0")}>
      {sortedMilestones.map((milestone, index) => (
        <div key={milestone.id} className="flex items-center">
          {/* Node */}
          <div className="flex flex-col items-center">
            <div
              className={cn(
                "w-6 h-6 rounded-full border-2 flex items-center justify-center",
                getStatusColor(milestone.status)
              )}
            >
              {getStatusIcon(milestone.status)}
            </div>
            {!compact && (
              <div className="mt-1 text-center">
                <p className="text-xs font-medium text-gray-900">
                  M{milestone.order_index}
                </p>
                <p className="text-[10px] text-gray-500 max-w-[60px] truncate">
                  {milestone.title}
                </p>
                <p className="text-[10px] text-gray-400">
                  {getStatusLabel(milestone.status)}
                </p>
              </div>
            )}
          </div>
          
          {/* Connector line */}
          {index < sortedMilestones.length - 1 && (
            <div
              className={cn(
                "h-0.5 flex-1",
                compact ? "w-4 mx-0.5" : "w-8 mx-1",
                sortedMilestones[index + 1].status !== "pending"
                  ? "bg-green-500"
                  : milestone.status !== "pending"
                  ? "bg-gradient-to-r from-green-500 to-gray-300"
                  : "bg-gray-300"
              )}
            />
          )}
        </div>
      ))}
    </div>
  );
}
