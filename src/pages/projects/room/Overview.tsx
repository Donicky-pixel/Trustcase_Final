import { cn } from "@/lib/utils";
import { Link, useOutletContext } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  CheckCircle,
  Clock,
  DollarSign,
  FileText,
  MessageSquare,
  AlertTriangle,
  Users,
  ArrowRight,
  Package,
} from "lucide-react";
import { format, differenceInDays } from "date-fns";
import type { Project, Milestone, MilestoneStatus } from "@/types/projects";
import { milestoneStatusLabels, projectStatusLabels } from "@/types/projects";
import { MilestoneTimeline } from "@/components/projects/room/MilestoneTimeline";
import { HealthIndicators } from "@/components/projects/room/HealthIndicators";
import { EscrowCard } from "@/components/projects/room/EscrowCard";

// Mock data
const mockMilestones: Milestone[] = [
  {
    id: "m1", project_id: "1", title: "M1: 需求確認", description: "", percentage: 10, amount: 10000,
    estimated_days: 5, order_index: 0, status: "paid", deadline_at: null, delivered_at: "2026-01-20", approved_at: "2026-01-20", paid_at: "2026-01-21", created_at: "", updated_at: ""
  },
  {
    id: "m2", project_id: "1", title: "M2: UI/UX 設計", description: "", percentage: 20, amount: 20000,
    estimated_days: 10, order_index: 1, status: "approved", deadline_at: null, delivered_at: "2026-01-28", approved_at: "2026-01-29", paid_at: null, created_at: "", updated_at: ""
  },
  {
    id: "m3", project_id: "1", title: "M3: 前端開發", description: "", percentage: 25, amount: 25000,
    estimated_days: 14, order_index: 2, status: "in_progress", deadline_at: "2026-02-15", delivered_at: null, approved_at: null, paid_at: null, created_at: "", updated_at: ""
  },
  {
    id: "m4", project_id: "1", title: "M4: 後端開發", description: "", percentage: 30, amount: 30000,
    estimated_days: 14, order_index: 3, status: "pending", deadline_at: null, delivered_at: null, approved_at: null, paid_at: null, created_at: "", updated_at: ""
  },
  {
    id: "m5", project_id: "1", title: "M5: 測試與上線", description: "", percentage: 15, amount: 15000,
    estimated_days: 7, order_index: 4, status: "pending", deadline_at: null, delivered_at: null, approved_at: null, paid_at: null, created_at: "", updated_at: ""
  },
];

const mockTeamMembers = [
  { id: "1", name: "Alice Chen", role: "前端工程師", avatar: null },
  { id: "2", name: "Bob Wang", role: "後端工程師", avatar: null },
  { id: "3", name: "Carol Liu", role: "UI/UX 設計師", avatar: null },
];

function getMilestoneProgress(milestones: Milestone[]) {
  const completed = milestones.filter((m) => m.status === "paid" || m.status === "approved").length;
  return Math.round((completed / milestones.length) * 100);
}

function getCurrentMilestone(milestones: Milestone[]) {
  return milestones.find((m) => m.status === "in_progress" || m.status === "delivered" || m.status === "revision_requested");
}

function MilestoneProgressBar({
  milestones,
}: {
  milestones: Milestone[];
}) {
  const total = Math.max(1, milestones.length);

  // 你原本的 completed 規則沿用
  const completed = milestones.filter(
    (m) => m.status === "paid" || m.status === "approved"
  ).length;

  // 進度條填充：完成比例（和你 progress% 一致）
  const percent = Math.round((completed / total) * 100);

  return (
    <div className="relative w-full">
      {/* 背景線 */}
      <div className="h-2 w-full rounded-full bg-gray-200" />

      {/* 進度線 */}
      <div
        className="absolute left-0 top-0 h-2 rounded-full bg-primary transition-all"
        style={{ width: `${percent}%` }}
      />

      {/* 節點：每個里程碑一顆實心圓，置中穿過進度線 */}
      <div className="absolute inset-0 flex items-center justify-between">
        {milestones.map((m) => {
          const isDone = m.status === "paid" || m.status === "approved";
          const isActive =
            m.status === "in_progress" || m.status === "delivered" || m.status === "revision_requested";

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
  const { project } = useOutletContext<{ project: Project }>();
  const currentMilestone = getCurrentMilestone(mockMilestones);
  const progress = getMilestoneProgress(mockMilestones);
  const paidAmount = mockMilestones
    .filter((m) => m.status === "paid")
    .reduce((sum, m) => sum + m.amount, 0);
  const totalAmount = mockMilestones.reduce((sum, m) => sum + m.amount, 0);
  
  // Get next deadline
  const nextDeadline = currentMilestone?.deadline_at
    ? new Date(currentMilestone.deadline_at)
    : null;
  const daysRemaining = nextDeadline
    ? differenceInDays(nextDeadline, new Date())
    : null;
  
  // Mock: determine if current user is freelancer
  const isFreelancer = true;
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
                  {currentMilestone?.title.split(":")[0] || "N/A"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Users className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">團隊成員</p>
                <p className="text-lg font-semibold text-gray-900">
                  {mockTeamMembers.length} 人
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Current Milestone & Progress */}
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
                      <h4 className="font-semibold text-gray-900">{currentMilestone.title}</h4>
                      <p className="text-sm text-gray-600">{currentMilestone.description}</p>
                    </div>
                    <Badge variant="outline" className="bg-blue-100 text-blue-700">
                      {milestoneStatusLabels[currentMilestone.status]}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-gray-600 mb-4">
                    <span>託管金額：NT$ {currentMilestone.amount.toLocaleString()}</span>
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
              <div className="space-y-4">
                {mockMilestones.map((m, index) => (
                  <div key={m.id} className="flex items-center gap-4">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                        m.status === "paid" || m.status === "approved"
                          ? "bg-green-500 text-white"
                          : m.status === "in_progress" || m.status === "delivered"
                          ? "bg-primary-500 text-white"
                          : "bg-gray-200 text-gray-600"
                      }`}
                    >
                      {m.status === "paid" || m.status === "approved" ? (
                        <CheckCircle className="w-4 h-4" />
                      ) : (
                        index + 1
                      )}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">{m.title}</p>
                      <p className="text-xs text-gray-500">
                        {m.percentage}% · NT$ {m.amount.toLocaleString()}
                      </p>
                    </div>
                    <Badge
                      variant="outline"
                      className={
                        m.status === "paid"
                          ? "bg-green-100 text-green-700"
                          : m.status === "approved"
                          ? "bg-blue-100 text-blue-700"
                          : m.status === "in_progress"
                          ? "bg-amber-100 text-amber-700"
                          : "bg-gray-100 text-gray-600"
                      }
                    >
                      {milestoneStatusLabels[m.status]}
                    </Badge>
                  </div>
                ))}
              </div>
              <div className="mt-4 pt-4 border-t">
                <div className="flex items-center justify-between text-sm mb-2">
                  <span className="text-gray-500">整體進度</span>
                  <span className="font-medium text-gray-900">{progress}%</span>
                </div>
               <MilestoneProgressBar milestones={mockMilestones} />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column - Team & Quick Actions */}
        <div className="space-y-6">
          {/* Team Members */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">團隊成員</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {mockTeamMembers.map((member) => (
                  <div key={member.id} className="flex items-center gap-3">
                    <Avatar className="h-9 w-9">
                      <AvatarImage src={member.avatar || undefined} />
                      <AvatarFallback className="bg-primary-100 text-primary-600 text-sm">
                        {member.name[0]}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="text-sm font-medium text-gray-900">{member.name}</p>
                      <p className="text-xs text-gray-500">{member.role}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          {/* <Card>
            <CardHeader>
              <CardTitle className="text-lg">快速操作</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Link to="messages">
                <Button variant="outline" className="w-full justify-start">
                  <MessageSquare className="w-4 h-4 mr-2" />
                  發送訊息
                </Button>
              </Link>
              <Link to="contract">
                <Button variant="outline" className="w-full justify-start">
                  <FileText className="w-4 h-4 mr-2" />
                  查看合約
                </Button>
              </Link>
              <Link to="changes">
                <Button variant="outline" className="w-full justify-start">
                  <AlertTriangle className="w-4 h-4 mr-2" />
                  提出變更請求
                </Button>
              </Link>
            </CardContent>
          </Card> */}

          {/* Financial Summary */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">款項概覽</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">總金額</span>
                <span className="font-semibold text-gray-900">
                  NT$ {totalAmount.toLocaleString()}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">已放款</span>
                <span className="font-semibold text-green-600">
                  NT$ {paidAmount.toLocaleString()}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">待放款</span>
                <span className="font-semibold text-amber-600">
                  NT$ {(totalAmount - paidAmount).toLocaleString()}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
