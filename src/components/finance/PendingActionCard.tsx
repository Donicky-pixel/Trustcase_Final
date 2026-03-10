import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertTriangle, DollarSign } from "lucide-react";

interface PendingAction {
  id: string;
  type: "release" | "claim";
  projectTitle: string;
  milestoneTitle: string;
  amount: number;
}

interface PendingActionCardProps {
  actions: PendingAction[];
  onAction: (action: PendingAction) => void;
}

export function PendingActionCard({ actions, onAction }: PendingActionCardProps) {
  if (actions.length === 0) return null;

  return (
    <div className="space-y-2">
      <h3 className="text-sm font-medium text-muted-foreground">待處理事項</h3>
      {actions.map((action) => (
        <Card key={action.id} className="border-amber-200 bg-amber-50/50 dark:border-amber-800 dark:bg-amber-950/30">
          <CardContent className="py-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              {action.type === "release" ? (
                <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400" />
              ) : (
                <DollarSign className="w-5 h-5 text-green-600 dark:text-green-400" />
              )}
              <span className="text-sm">
                {action.projectTitle} {action.milestoneTitle} 已驗收通過，
                {action.type === "release" ? "待放款" : "可請款"}{" "}
                <span className="font-medium text-foreground">
                  NT$ {action.amount.toLocaleString()}
                </span>
              </span>
            </div>
            <Button size="sm" onClick={() => onAction(action)}>
              {action.type === "release" ? "放款" : "請款"} →
            </Button>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
