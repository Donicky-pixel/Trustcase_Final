import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ChevronRight } from "lucide-react";
import type { EscrowProjectStatus } from "@/types/finance";

interface EscrowStatusTableProps {
  projects: EscrowProjectStatus[];
  role: "client" | "freelancer";
}

const statusLabels = {
  pending: "待開始",
  in_progress: "進行中",
  delivered: "已交付",
  approved: "已驗收",
  paid: "已支付",
};

const statusColors = {
  pending: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
  in_progress: "bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300",
  delivered: "bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300",
  approved: "bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300",
  paid: "bg-primary/10 text-primary",
};

export function EscrowStatusTable({ projects, role }: EscrowStatusTableProps) {
  const totalAmount = projects.reduce((sum, p) => sum + p.totalAmount, 0);
  const totalReleased = projects.reduce((sum, p) => sum + p.releasedAmount, 0);
  const totalPending = projects.reduce((sum, p) => sum + p.pendingAmount, 0);

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base">
          {role === "client" ? "託管狀態" : "收入狀態"}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Header */}
          <div className="grid grid-cols-4 text-sm font-medium text-muted-foreground border-b pb-2">
            <span>專案</span>
            <span className="text-right">
              {role === "client" ? "總金額" : "合約金額"}
            </span>
            <span className="text-right">
              {role === "client" ? "已放款" : "已收款"}
            </span>
            <span className="text-right">
              {role === "client" ? "待放款" : "待收款"}
            </span>
          </div>

          {/* Projects */}
          {projects.map((project) => (
            <div key={project.projectId} className="space-y-2">
              <Link
                to={`/projects/${project.projectId}/room`}
                className="grid grid-cols-4 text-sm hover:bg-muted/50 -mx-2 px-2 py-1 rounded transition-colors group"
              >
                <span className="font-medium text-foreground flex items-center gap-1">
                  {project.projectTitle}
                  <ChevronRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                </span>
                <span className="text-right">
                  NT$ {project.totalAmount.toLocaleString()}
                </span>
                <span className="text-right text-green-600 dark:text-green-400">
                  NT$ {project.releasedAmount.toLocaleString()}
                </span>
                <span className="text-right text-amber-600 dark:text-amber-400">
                  NT$ {project.pendingAmount.toLocaleString()}
                </span>
              </Link>
              
              {/* Milestones */}
              <div className="pl-4 space-y-1">
                {project.milestones
                  .filter((m) => m.status !== "released")
                  .map((milestone) => (
                    <div
                      key={milestone.id}
                      className="grid grid-cols-4 text-xs text-muted-foreground"
                    >
                      <span className="flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground/50" />
                        {milestone.title}
                        <Badge
                          variant="secondary"
                          className={statusColors[milestone.status]}
                        >
                          {statusLabels[milestone.status]}
                        </Badge>
                      </span>
                      <span></span>
                      <span></span>
                      <span className="text-right">
                        NT$ {milestone.amount.toLocaleString()}
                      </span>
                    </div>
                  ))}
              </div>
            </div>
          ))}

          {/* Total */}
          <div className="grid grid-cols-4 text-sm font-medium border-t pt-2">
            <span>合計</span>
            <span className="text-right">
              NT$ {totalAmount.toLocaleString()}
            </span>
            <span className="text-right text-green-600 dark:text-green-400">
              NT$ {totalReleased.toLocaleString()}
            </span>
            <span className="text-right text-amber-600 dark:text-amber-400">
              NT$ {totalPending.toLocaleString()}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
