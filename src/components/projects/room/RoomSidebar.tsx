import { Link } from "react-router-dom";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { ProjectStatusBadge } from "@/components/projects/ProjectStatusBadge";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import { Users, Calendar, DollarSign, Target } from "lucide-react";
import { format } from "date-fns";
import { zhTW } from "date-fns/locale";
import type { Project, Milestone } from "@/types/projects";
import { freelancerRoleLabels } from "@/types/projects";

interface ProjectMember {
  id: string;
  user_id: string;
  display_name: string;
  avatar_url?: string;
  role?: string;
  is_client: boolean;
}

interface RoomSidebarProps {
  project: Project;
  milestones: Milestone[];
  members: ProjectMember[];
}

function MilestoneProgressBar({
  milestones,
}: {
  milestones: Milestone[];
}) {
  const count = Math.max(2, milestones.length);

  // 定義完成：accepted / released / approved / paid 視為完成
  const completedCount = milestones.filter(
    (m) => m.status === "accepted" || m.status === "released" || m.status === "approved" || m.status === "paid"
  ).length;

  /**
   * 🛠️ 修正邏輯：
   * 線條應該只連接「已完成」的區間。
   * 如果完成 2 個，藍色線應該只連到第 2 顆點，寬度應該是 50% (1段/2段)。
   */
  const fillPercent = count > 1 
    ? (Math.max(0, completedCount - 1) / (count - 1)) * 100 
    : 0;

  return (
    <div className="relative w-full py-2">
      <div className="relative h-2 rounded-full bg-gray-200">
        {/* 藍色進度線：只延伸到最後一個「已完成」的里程碑 */}
        <div
          className="absolute left-0 top-0 h-2 rounded-full bg-primary transition-all duration-500"
          style={{ width: `${fillPercent}%` }}
        />

        {/* 圓點標記 */}
        {Array.from({ length: count }).map((_, i) => {
          const left = (i / (count - 1)) * 100;
          
          // 邏輯：索引小於完成數量的點顯示為完成（藍色）
          // 索引等於完成數量的點（目前正在做的）也可以給藍色，或維持灰色
          const isReached = i < completedCount; 
          const isCurrent = i === completedCount; // 當前正在進行的階段

          return (
            <div
              key={i}
              className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2"
              style={{ left: `${left}%` }}
            >
              <div
                className={[
                  "w-3.5 h-3.5 rounded-full ring-2 ring-white transition-colors duration-300",
                  isReached ? "bg-primary" : isCurrent ? "bg-blue-400" : "bg-gray-300",
                ].join(" ")}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function RoomSidebar({ project, milestones, members }: RoomSidebarProps) {
  // 計算數值進度
  const completedMilestones = milestones.filter(
    (m) => m.status === "accepted" || m.status === "released" || m.status === "approved" || m.status === "paid"
  ).length;
  
  const progressPercent = milestones.length > 0 
    ? Math.round((completedMilestones / milestones.length) * 100) 
    : 0;

  // 尋找當前階段
  const currentMilestone = milestones.find(
    (m) => m.status === "funded" || m.status === "in_progress" || m.status === "submitted" || m.status === "revision_requested" || m.status === "delivered"
  );

  // 金額計算
  const totalBudget = milestones.reduce((sum, m) => sum + m.amount, 0);
  const paidAmount = milestones
    .filter((m) => m.status === "released" || m.status === "paid")
    .reduce((sum, m) => sum + m.amount, 0);

  return (
    <aside className="w-64 flex-shrink-0 hidden lg:block">
      <Card className="sticky top-4 border-none shadow-sm bg-white">
        <CardContent className="p-4 space-y-4">
          {/* 專案標題與狀態 */}
          <div>
            <ProjectStatusBadge status={project.status} className="mb-2" />
            <h2 className="font-semibold text-gray-900 line-clamp-2">
              {project.title}
            </h2>
          </div>

          <Separator />

          {/* 進度條部分 */}
          <div>
            <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
              <Target className="w-4 h-4" />
              <span>整體進度</span>
            </div>
            
            <MilestoneProgressBar milestones={milestones} />

            <div className="mt-2 flex justify-between items-center">
              <p className="text-xs text-gray-600">
                {completedMilestones} / {milestones.length} 里程碑
              </p>
              <span className="text-primary-600 font-bold text-sm">
                {progressPercent}%
              </span>
            </div>
          </div>

          {/* 目前階段 */}
          {currentMilestone && (
            <div className="bg-gray-50 p-2 rounded-lg">
              <div className="flex items-center gap-2 text-xs text-gray-500 mb-1">
                <Calendar className="w-3 h-3" />
                <span>目前階段</span>
              </div>
              <p className="text-sm font-medium text-gray-900 truncate">
                M{currentMilestone.order_index} {currentMilestone.title}
              </p>
            </div>
          )}

          {/* 預算狀態 */}
          <div>
            <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
              <DollarSign className="w-4 h-4" />
              <span>託管金額</span>
            </div>
            <p className="text-sm text-gray-900">
              已放款：
              <span className="font-bold text-primary-600">
                NT$ {paidAmount.toLocaleString()}
              </span>
            </p>
            <p className="text-[10px] text-gray-400">
              / NT$ {totalBudget.toLocaleString()} 總預算
            </p>
          </div>

          <Separator />

          {/* 成員列表 */}
          <div>
            <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
              <Users className="w-4 h-4" />
              <span>專案成員</span>
            </div>
            <div className="space-y-3">
              {members.map((member) => (
                <div key={member.id} className="flex items-center gap-2">
                  <Avatar className="h-7 w-7 ring-1 ring-gray-100">
                    <AvatarImage src={member.avatar_url} />
                    <AvatarFallback className="bg-primary-50 text-primary-600 text-[10px]">
                      {member.display_name?.[0]}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-gray-900 truncate">
                      {member.display_name}
                    </p>
                    <p className="text-[10px] text-gray-400">
                      {member.is_client ? "案主" : (member.role ? freelancerRoleLabels[member.role as keyof typeof freelancerRoleLabels] || member.role : "接案者")}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </aside>
  );
}