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

  // ✅ 你原本完成定義：approved / paid 視為完成
  const completed = milestones.filter(
    (m) => m.status === "approved" || m.status === "paid"
  ).length;

  // ✅ clamp：0 ~ (count-1)
  const activeIndex = Math.max(0, Math.min(count - 1, completed));

  // ✅ fill 停在「activeIndex 那顆點」的中心位置
  const fillPercent = (activeIndex / (count - 1)) * 100;

  return (
    <div className="relative w-full py-2">
      <div className="relative h-2 rounded-full bg-gray-200">
        {/* fill：只到圓點中心，不穿過 */}
        <div
          className="absolute left-0 top-0 h-2 rounded-full bg-primary"
          style={{ width: `${fillPercent}%` }}
        />

        {/* dots：到達=primary，未到達=gray */}
        {Array.from({ length: count }).map((_, i) => {
          const left = (i / (count - 1)) * 100;
          const reached = i <= activeIndex;

          return (
            <div
              key={i}
              className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2"
              style={{ left: `${left}%` }}
            >
              <div
                className={[
                  "w-3.5 h-3.5 rounded-full ring-2 ring-white",
                  reached ? "bg-primary" : "bg-gray-300",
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
  // Calculate overall progress
  const completedMilestones = milestones.filter(
    (m) => m.status === "approved" || m.status === "paid"
  ).length;
  const progressPercent = milestones.length > 0 
    ? Math.round((completedMilestones / milestones.length) * 100) 
    : 0;

  // Find current milestone
  const currentMilestone = milestones.find(
    (m) => m.status === "in_progress" || m.status === "delivered"
  );

  // Calculate total budget
  const totalBudget = milestones.reduce((sum, m) => sum + m.amount, 0);
  const paidAmount = milestones
    .filter((m) => m.status === "paid")
    .reduce((sum, m) => sum + m.amount, 0);

  return (
    <aside className="w-64 flex-shrink-0 hidden lg:block">
      <Card className="sticky top-4">
        <CardContent className="p-4 space-y-4">
          {/* Project Title & Status */}
          <div>
            <ProjectStatusBadge status={project.status} className="mb-2" />
            <h2 className="font-semibold text-gray-900 line-clamp-2">
              {project.title}
            </h2>
          </div>

          <Separator />

          {/* Progress */}
          <div>
            <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
              <Target className="w-4 h-4" />
              <span>整體進度</span>
            </div>
            <MilestoneProgressBar milestones={milestones} />


            <p className="text-sm text-gray-600">
              {completedMilestones} / {milestones.length} 里程碑完成
              <span className="text-primary-600 font-medium ml-1">
                ({progressPercent}%)
              </span>
            </p>
          </div>

          {/* Current Stage */}
          {currentMilestone && (
            <div>
              <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
                <Calendar className="w-4 h-4" />
                <span>目前階段</span>
              </div>
              <p className="text-sm font-medium text-gray-900">
                M{currentMilestone.order_index} {currentMilestone.title}
              </p>
              {currentMilestone.deadline_at && (
                <p className="text-xs text-gray-500 mt-0.5">
                  截止：{format(new Date(currentMilestone.deadline_at), "yyyy/MM/dd", { locale: zhTW })}
                </p>
              )}
            </div>
          )}

          {/* Budget / Escrow */}
          <div>
            <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
              <DollarSign className="w-4 h-4" />
              <span>託管狀態</span>
            </div>
            <p className="text-sm text-gray-900">
              已放款：
              <span className="font-medium text-primary-600">
                NT$ {paidAmount.toLocaleString()}
              </span>
            </p>
            <p className="text-xs text-gray-500">
              / NT$ {totalBudget.toLocaleString()} 總金額
            </p>
          </div>

          <Separator />

          {/* Members */}
          <div>
            <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
              <Users className="w-4 h-4" />
              <span>專案成員</span>
            </div>
            <div className="space-y-2">
              {members.map((member) => (
                <div key={member.id} className="flex items-center gap-2">
                  <Avatar className="h-7 w-7">
                    <AvatarImage src={member.avatar_url} />
                    <AvatarFallback className="bg-primary-100 text-primary-600 text-xs">
                      {member.display_name?.[0] || "U"}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {member.display_name}
                    </p>
                    <p className="text-xs text-gray-500">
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
