import { ReactNode } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface StatCardProps {
  icon: ReactNode;
  label: string;
  value: string;
  subLabel?: string;
  trend?: {
    value: string;
    positive: boolean;
  };
  action?: ReactNode;
  variant?: "default" | "success" | "warning" | "primary";
}

const variantStyles = {
  default: "bg-muted/50",
  success: "bg-green-50 dark:bg-green-950/30",
  warning: "bg-amber-50 dark:bg-amber-950/30",
  primary: "bg-primary/5",
};

const iconStyles = {
  default: "text-muted-foreground",
  success: "text-green-600 dark:text-green-400",
  warning: "text-amber-600 dark:text-amber-400",
  primary: "text-primary",
};

export function StatCard({
  icon,
  label,
  value,
  subLabel,
  trend,
  action,
  variant = "default",
}: StatCardProps) {
  return (
    <Card className={cn("border", variantStyles[variant])}>
      <CardContent className="pt-6">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className={iconStyles[variant]}>{icon}</span>
              <span className="text-sm text-muted-foreground">{label}</span>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-foreground">{value}</span>
              {trend && (
                <span
                  className={cn(
                    "text-sm font-medium",
                    trend.positive
                      ? "text-green-600 dark:text-green-400"
                      : "text-red-600 dark:text-red-400"
                  )}
                >
                  {trend.positive ? "▲" : "▼"} {trend.value}
                </span>
              )}
            </div>
            {subLabel && (
              <p className="text-sm text-muted-foreground">{subLabel}</p>
            )}
          </div>
          {action && <div>{action}</div>}
        </div>
      </CardContent>
    </Card>
  );
}
