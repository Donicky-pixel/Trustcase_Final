import { cn } from "@/lib/utils";
import { Clock, MessageSquare, AlertTriangle, Check } from "lucide-react";

interface HealthIndicatorsProps {
  scheduleStatus: "on_track" | "at_risk" | "delayed";
  communicationStatus: "active" | "slow" | "inactive";
  disputeStatus: "none" | "pending" | "resolved";
}

export function HealthIndicators({
  scheduleStatus,
  communicationStatus,
  disputeStatus,
}: HealthIndicatorsProps) {
  const indicators = [
    {
      label: "時程狀態",
      icon: Clock,
      status: scheduleStatus,
      statusLabel: {
        on_track: "正常",
        at_risk: "有風險",
        delayed: "已延遲",
      }[scheduleStatus],
      color: {
        on_track: "text-green-600 bg-green-50 border-green-200",
        at_risk: "text-amber-600 bg-amber-50 border-amber-200",
        delayed: "text-red-600 bg-red-50 border-red-200",
      }[scheduleStatus],
      dotColor: {
        on_track: "bg-green-500",
        at_risk: "bg-amber-500",
        delayed: "bg-red-500",
      }[scheduleStatus],
    },
    {
      label: "溝通狀態",
      icon: MessageSquare,
      status: communicationStatus,
      statusLabel: {
        active: "順暢",
        slow: "較慢",
        inactive: "停滯",
      }[communicationStatus],
      color: {
        active: "text-green-600 bg-green-50 border-green-200",
        slow: "text-amber-600 bg-amber-50 border-amber-200",
        inactive: "text-red-600 bg-red-50 border-red-200",
      }[communicationStatus],
      dotColor: {
        active: "bg-green-500",
        slow: "bg-amber-500",
        inactive: "bg-red-500",
      }[communicationStatus],
    },
    {
      label: "爭議狀態",
      icon: AlertTriangle,
      status: disputeStatus,
      statusLabel: {
        none: "無爭議",
        pending: "處理中",
        resolved: "已解決",
      }[disputeStatus],
      color: {
        none: "text-green-600 bg-green-50 border-green-200",
        pending: "text-red-600 bg-red-50 border-red-200",
        resolved: "text-gray-600 bg-gray-50 border-gray-200",
      }[disputeStatus],
      dotColor: {
        none: "bg-green-500",
        pending: "bg-red-500",
        resolved: "bg-gray-500",
      }[disputeStatus],
    },
  ];

  return (
    <div className="grid grid-cols-3 gap-3">
      {indicators.map((indicator) => (
        <div
          key={indicator.label}
          className={cn(
            "px-4 py-3 rounded-lg border flex items-center gap-3",
            indicator.color
          )}
        >
          <div className={cn("w-2.5 h-2.5 rounded-full", indicator.dotColor)} />
          <div>
            <p className="text-xs text-gray-500">{indicator.label}</p>
            <p className="text-sm font-medium">{indicator.statusLabel}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
