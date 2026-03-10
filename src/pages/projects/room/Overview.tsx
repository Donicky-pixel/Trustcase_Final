import { cn } from "@/lib/utils";
import { Link, useOutletContext } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  CheckCircle,
  Clock,
  DollarSign,
  Users,
  ArrowRight,
} from "lucide-react";
import { differenceInDays } from "date-fns";
import type { Project, Milestone } from "@/types/projects";
import { milestoneStatusLabels } from "@/types/projects";

/** 後端欄位映射 */
function mapDbToMilestone(raw: any): Milestone {
  return {
    ...raw,
    order_index: raw.seq ?? raw.order_index ?? 0,
    percentage: raw.weight ?? raw.percentage ?? 0,
    deadline_at: raw.due_date ?? raw.deadline_at ?? null,
    estimated_days: raw.timeout_days ?? raw.estimated_days ?? null,
  };
}

function getMilestoneProgress(milestones: Milestone[]) {
  if (!milestones.length) return 0;
  const completed = milestones.filter((m) => m.status === "paid" || m.status === "approved" || m.status === "accepted" || m.status === "released").length;
  return Math.round((completed / milestones.length) * 100);
}

function getCurrentMilestone(milestones: Milestone[]) {
  return milestones.find((m) => m.status === "in_progress" || m.status === "submitted" || m.status === "revision_requested" || m.status === "funded");
}

function MilestoneProgressBar({ milestones }: { milestones: Milestone[] }) {
  const total = Math.max(1, milestones.length);
  const completed = milestones.filter(
    (m) => m.status === "paid" || m.status === "approved" || m.status === "accepted" || m.status === "released"
  ).length;
  const percent = Math.round((completed / total) * 100);

  return (
    <div className="relative w-full">
      <div className="h-2 w-full rounded-full bg-gray-200" />
      <div
        className="absolute left-0 top-0 h-2 rounded-full bg-primary transition-all"
        style={{ width: `${percent}%` }}
      />
      <div className="absolute inset-0 flex items-center justify-between">
        {milestones.map((m) => {
          const isDone = m.status === "paid" || m.status === "approved" || m.status === "accepted" || m.status === "released";
          const isActive = m.status === "in_progress" || m.status === "submitted" || m.status === "revision_requested" || m.status === "funded";
          return (
            <div
              key={m.id}
              className={cn(
                "h-4 w-4 rounded-full border-2",
                isDone
                  ? "bg-green-500 border-green-500"
                  : isActive
                    ? "bg-primary border-primary"
                    : "bg-white border-gray-300"
              )}
            />
          );
        })}
      </div>
    </div>
  );
}

export default function RoomOverview() {
  const { project, milestones: rawMilestones } = useOutletContext<{ project: Project; milestones: any[] }>();
  const milestones = (rawMilestones || []).map(mapDbToMilestone);

  const currentMilestone = getCurrentMilestone(milestones);
  const progress = getMilestoneProgress(milestones);

  const paidAmount = milestones
    .filter((m) => m.status === "paid" || m.status === "released")
    .reduce((sum, m) => sum + (m.amount ?? 0), 0);
  const escrowedAmount = milestones
    .filter((m) => m.status === "funded" || m.status === "in_progress" || m.status === "submitted" || m.status === "revision_requested" || m.status === "accepted")
    .reduce((sum, m) => sum + (m.amount ?? 0), 0);
  const milestoneTotalAmount = milestones.reduce((sum, m) => sum + (m.amount ?? 0), 0);
  const totalAmount = project.total_amount || milestoneTotalAmount;

  const nextDeadline = currentMilestone?.deadline_at
    ? new Date(currentMilestone.deadline_at)
    : null;
  const daysRemaining = nextDeadline
    ? differenceInDays(nextDeadline, new Date())
    : null;

  return (
    <div className="space-y-6">
      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary-100 rounded-lg">
                <CheckCircle className="w-5 h-5 text-primary-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">完成進度</p>
                <p className="text-lg font-semibold text-gray-900">{progress}%</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <DollarSign className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">已放款</p>
                <p className="text-lg font-semibold text-gray-900">
                  NT$ {paidAmount.toLocaleString()}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-amber-100 rounded-lg">
                <Clock className="w-5 h-5 text-amber-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">目前階段</p>
                <p className="text-lg font-semibold text-gray-900">
                  {currentMilestone ? `M${currentMilestone.order_index}` : "N/A"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Clock className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">下個截止日</p>
                <p className="text-lg font-semibold text-gray-900">
                  {daysRemaining !== null ? `${daysRemaining} 天` : "未設定"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Current Milestone */}
          {currentMilestone && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Clock className="w-5 h-5 text-primary-600" />
                  目前進行中
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="p-4 border border-primary-200 rounded-lg bg-primary-50">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h4 className="font-semibold text-gray-900">M{currentMilestone.order_index}: {currentMilestone.title}</h4>
                      <p className="text-sm text-gray-600">{currentMilestone.description}</p>
                    </div>
                    <Badge variant="outline" className="bg-blue-100 text-blue-700">
                      {milestoneStatusLabels[currentMilestone.status] || currentMilestone.status}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-gray-600 mb-4">
                    <span>託管金額：NT$ {(currentMilestone.amount ?? 0).toLocaleString()}</span>
                    {currentMilestone.deadline_at && (
                      <span>截止日期：{currentMilestone.deadline_at.split("T")[0]}</span>
                    )}
                  </div>
                  <Link to="milestones">
                    <Button className="w-full">
                      查看里程碑詳情
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Milestone Progress */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">里程碑進度</CardTitle>
            </CardHeader>
            <CardContent>
              {milestones.length > 0 ? (
                <>
                  <div className="space-y-4">
                    {milestones.map((m, index) => (
                      <div key={m.id} className="flex items-center gap-4">
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                            m.status === "paid" || m.status === "approved" || m.status === "accepted" || m.status === "released"
                              ? "bg-green-500 text-white"
                              : m.status === "in_progress" || m.status === "submitted" || m.status === "funded"
                              ? "bg-primary-500 text-white"
                              : "bg-gray-200 text-gray-600"
                          }`}
                        >
                          {m.status === "paid" || m.status === "approved" || m.status === "accepted" || m.status === "released" ? (
                            <CheckCircle className="w-4 h-4" />
                          ) : (
                            index + 1
                          )}
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-medium text-gray-900">M{m.order_index}: {m.title}</p>
                          <p className="text-xs text-gray-500">
                            NT$ {(m.amount ?? 0).toLocaleString()}
                            {m.deadline_at ? ` · 截止 ${m.deadline_at.split("T")[0]}` : ""}
                          </p>
                        </div>
                        <Badge
                          variant="outline"
                          className={
                            m.status === "paid" || m.status === "released"
                              ? "bg-green-100 text-green-700"
                              : m.status === "approved" || m.status === "accepted"
                              ? "bg-blue-100 text-blue-700"
                              : m.status === "in_progress" || m.status === "submitted" || m.status === "funded"
                              ? "bg-amber-100 text-amber-700"
                              : "bg-gray-100 text-gray-600"
                          }
                        >
                          {milestoneStatusLabels[m.status] || m.status}
                        </Badge>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 pt-4 border-t">
                    <div className="flex items-center justify-between text-sm mb-2">
                      <span className="text-gray-500">整體進度</span>
                      <span className="font-medium text-gray-900">{progress}%</span>
                    </div>
                    <MilestoneProgressBar milestones={milestones} />
                  </div>
                </>
              ) : (
                <div className="text-center py-8 text-gray-400 text-sm">尚未建立里程碑</div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Financial Summary */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">款項概覽</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">專案總額</span>
                <span className="font-semibold text-gray-900">
                  NT$ {totalAmount.toLocaleString()}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">已託管</span>
                <span className="font-semibold text-blue-600">
                  NT$ {escrowedAmount.toLocaleString()}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">已放款</span>
                <span className="font-semibold text-green-600">
                  NT$ {paidAmount.toLocaleString()}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">待託管</span>
                <span className="font-semibold text-amber-600">
                  NT$ {(totalAmount - escrowedAmount - paidAmount).toLocaleString()}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
