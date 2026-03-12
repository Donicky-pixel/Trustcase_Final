import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { MilestoneStatusBadge } from "./MilestoneStatusBadge";
import { format, formatDistanceToNow, isPast } from "date-fns";
import { zhTW } from "date-fns/locale";
import { Calendar, DollarSign, CheckCircle, AlertTriangle, Upload, Eye } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Milestone, AcceptanceCriteria } from "@/types/projects";

interface MilestoneCardProps {
  milestone: Milestone;
  criteria?: AcceptanceCriteria[];
  isFreelancer?: boolean;
  onDeliver?: (milestoneId: string) => void;
  onApprove?: (milestoneId: string) => void;
  onRequestRevision?: (milestoneId: string) => void;
}

export function MilestoneCard({
  milestone,
  criteria = [],
  isFreelancer = false,
  onDeliver,
  onApprove,
  onRequestRevision,
}: MilestoneCardProps) {
  const isOverdue = milestone.deadline_at && isPast(new Date(milestone.deadline_at));
  const isActive = milestone.status === "in_progress" || milestone.status === "submitted";

  return (
    <div
      className={cn(
        "border rounded-lg p-5 bg-card",
        isActive ? "border-primary-300 ring-1 ring-primary-100" : "border-border",
        isOverdue && milestone.status !== "accepted" && milestone.status !== "released"
          ? "border-red-300"
          : ""
      )}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div>
          <h4 className="font-semibold text-gray-900">{milestone.title}</h4>
          {milestone.description && (
            <p className="text-sm text-gray-500 mt-1">{milestone.description}</p>
          )}
        </div>
        <MilestoneStatusBadge status={milestone.status} />
      </div>

      {/* Info Grid */}
      <div className="grid grid-cols-2 gap-4 mb-4 p-3 bg-gray-50 rounded-lg">
        <div className="flex items-center gap-2">
          <DollarSign className="w-4 h-4 text-gray-400" />
          <div>
            <p className="text-xs text-gray-500">託管金額</p>
            <p className="font-medium text-gray-900">
              NT$ {milestone.amount.toLocaleString()}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-gray-400" />
          <div>
            <p className="text-xs text-gray-500">截止日期</p>
            {milestone.deadline_at ? (
              <p
                className={cn(
                  "font-medium",
                  isOverdue &&
                    milestone.status !== "accepted" &&
                    milestone.status !== "released"
                    ? "text-red-600"
                    : "text-gray-900"
                )}
              >
                {format(new Date(milestone.deadline_at), "yyyy-MM-dd")}
                {isOverdue &&
                  milestone.status !== "accepted" &&
                  milestone.status !== "released" && (
                    <span className="text-xs ml-1">(已逾期)</span>
                  )}
              </p>
            ) : (
              <p className="text-gray-500">未設定</p>
            )}
          </div>
        </div>
      </div>

      {/* Progress */}
      <div className="mb-4">
        <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
          <span>佔總預算</span>
          <span>{milestone.percentage}%</span>
        </div>
        <Progress value={milestone.percentage} className="h-2" />
      </div>

      {/* Acceptance Criteria */}
      {criteria.length > 0 && (
        <div className="mb-4">
          <p className="text-xs text-gray-500 mb-2">驗收標準：</p>
          <div className="space-y-1.5">
            {criteria.map((c) => (
              <div key={c.id} className="flex items-start gap-2 text-sm">
                <CheckCircle
                  className={cn(
                    "w-4 h-4 mt-0.5 flex-shrink-0",
                    milestone.status === "accepted" || milestone.status === "released"
                      ? "text-green-500"
                      : "text-gray-300"
                  )}
                />
                <span className="text-gray-700">{c.description}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Delivery Status */}
      {milestone.delivered_at && (
        <div className="text-sm text-gray-500 mb-4">
          已交付於{" "}
          {formatDistanceToNow(new Date(milestone.delivered_at), {
            addSuffix: true,
            locale: zhTW,
          })}
        </div>
      )}

      {/* Actions */}
      <div className="pt-4 border-t border-border">
        {/* Freelancer Actions */}
        {isFreelancer && (
          <>
            {milestone.status === "in_progress" && (
              <Button onClick={() => onDeliver?.(milestone.id)} className="w-full">
                <Upload className="w-4 h-4 mr-2" />
                提交交付物
              </Button>
            )}
            {milestone.status === "revision_requested" && (
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-amber-600 text-sm">
                  <AlertTriangle className="w-4 h-4" />
                  案主要求修改
                </div>
                <Button onClick={() => onDeliver?.(milestone.id)} className="w-full">
                  重新提交
                </Button>
              </div>
            )}
            {(milestone.status === "pending" ||
              milestone.status === "submitted") && (
              <p className="text-sm text-gray-500 text-center">
                {milestone.status === "pending"
                  ? "等待前一階段完成..."
                  : "等待案主驗收中..."}
              </p>
            )}
          </>
        )}

        {/* Client Actions */}
        {!isFreelancer && (
          <>
            {milestone.status === "submitted" && (
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  onClick={() => onRequestRevision?.(milestone.id)}
                  className="flex-1"
                >
                  要求修改
                </Button>
                <Button onClick={() => onApprove?.(milestone.id)} className="flex-1">
                  <CheckCircle className="w-4 h-4 mr-2" />
                  通過驗收
                </Button>
              </div>
            )}
            {milestone.status === "pending" && (
              <p className="text-sm text-gray-500 text-center">
                等待接案者提交...
              </p>
            )}
            {milestone.status === "in_progress" && (
              <p className="text-sm text-gray-500 text-center">
                接案者正在進行中...
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
}
