import { Link } from "react-router-dom";
import { Target, DollarSign, Clock, Calendar, PartyPopper } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { RoleSlot } from "./RoleSlot";
import {
  LobbyRoom,
  LobbyRoomMember,
  LobbyRoomRole,
  FreelancerRole,
  freelancerRoleLabels,
} from "@/types/lobby";
import { cn } from "@/lib/utils";

type TeamStatus = "forming" | "ready" | "applied" | "shortlisted" | "selected" | "closed";

interface TeamCardProps {
  room: LobbyRoom;
  myMembership: LobbyRoomMember;
  myRole: LobbyRoomRole;
  status: TeamStatus;
  bidInfo?: {
    amount: number;
    duration_weeks: number;
    submitted_at: string;
  };
  onLeaveTeam?: () => void;
}

const statusLabels: Record<TeamStatus, string> = {
  forming: "組隊中",
  ready: "達標可投標",
  applied: "已投標",
  shortlisted: "入選待面試",
  selected: "被選定",
  closed: "已結束",
};

const statusStyles: Record<TeamStatus, string> = {
  forming: "bg-blue-100 text-blue-700 border-blue-200",
  ready: "bg-green-100 text-green-700 border-green-200",
  applied: "bg-amber-100 text-amber-700 border-amber-200",
  shortlisted: "bg-purple-100 text-purple-700 border-purple-200",
  selected: "bg-emerald-100 text-emerald-700 border-emerald-200",
  closed: "bg-gray-100 text-gray-700 border-gray-200",
};

export function TeamCard({
  room,
  myMembership,
  myRole,
  status,
  bidInfo,
  onLeaveTeam,
}: TeamCardProps) {
  const totalSlots = room.roles?.reduce((sum, r) => sum + r.headcount, 0) || 0;
  const filledSlots = room.members?.length || 0;
  const myProfitShare = myRole.profit_share_percentage;
  const myExpectedIncome = bidInfo
    ? Math.round(bidInfo.amount * (myProfitShare / 100))
    : room.target_project?.budget_min
    ? Math.round(room.target_project.budget_min * (myProfitShare / 100))
    : 0;

  return (
    <Card className={cn("card-hover", status === "selected" && "border-emerald-300 bg-emerald-50/30")}>
      <CardContent className="p-6">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <Target className="w-4 h-4 text-primary flex-shrink-0" />
              <h3 className="text-h4 text-gray-900 truncate">{room.name}</h3>
              {status === "selected" && <PartyPopper className="w-4 h-4 text-amber-500" />}
            </div>
            {room.target_project && (
              <p className="text-body-sm text-gray-500 truncate">
                目標案件：{room.target_project.title}
              </p>
            )}
          </div>
          <Badge variant="outline" className={statusStyles[status]}>
            {statusLabels[status]}
          </Badge>
        </div>

        {/* Budget/Bid Info */}
        <div className="flex items-center gap-4 text-body-sm text-gray-600 mb-4">
          {status === "applied" || status === "shortlisted" || status === "selected" ? (
            bidInfo && (
              <>
                <div className="flex items-center gap-1">
                  <DollarSign className="w-4 h-4 text-gray-400" />
                  <span>
                    {status === "selected" ? "成交金額" : "投標金額"}：NT${" "}
                    {bidInfo.amount.toLocaleString()}
                  </span>
                </div>
                {status !== "selected" && (
                  <div className="flex items-center gap-1">
                    <Clock className="w-4 h-4 text-gray-400" />
                    <span>工期：{bidInfo.duration_weeks} 週</span>
                  </div>
                )}
              </>
            )
          ) : room.target_project ? (
            <div className="flex items-center gap-1">
              <DollarSign className="w-4 h-4 text-gray-400" />
              <span>
                預算：NT$ {(room.target_project.budget_min || 0).toLocaleString()}
              </span>
            </div>
          ) : null}
        </div>

        {/* Members Status */}
        {(status === "forming" || status === "ready") && (
          <div className="mb-4">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-body-sm text-gray-600">
                成員：{filledSlots}/{totalSlots}
                {filledSlots === totalSlots && " ✓"}
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {room.roles?.map((roleSlot) => {
                const member = room.members?.find(
                  (m) => m.role === roleSlot.role
                );
                return (
                  <RoleSlot
                    key={roleSlot.id}
                    role={roleSlot.role}
                    filled={!!member}
                    member={member}
                    size="sm"
                  />
                );
              })}
            </div>
          </div>
        )}

        {/* My Role Info */}
        <div className="p-3 bg-gray-50 rounded-lg mb-4">
          <div className="text-body-sm text-gray-600">
            你的角色：
            <span className="font-medium text-gray-900">
              {freelancerRoleLabels[myMembership.role]}
            </span>
            <span className="mx-2">·</span>
            {status === "selected" ? (
              <span className="text-emerald-600 font-medium">
                預計收入 NT$ {myExpectedIncome.toLocaleString()}
              </span>
            ) : (
              <span>分潤 {myProfitShare}%</span>
            )}
          </div>
        </div>

        {/* Bid Date (for applied status) */}
        {status === "applied" && bidInfo && (
          <div className="flex items-center gap-2 text-body-sm text-gray-500 mb-4">
            <Calendar className="w-4 h-4" />
            <span>投標時間：{new Date(bidInfo.submitted_at).toLocaleDateString()}</span>
            <span className="mx-2">·</span>
            <span>狀態：等待案主審查</span>
          </div>
        )}

        {/* Next Step (for selected status) */}
        {status === "selected" && (
          <div className="text-body-sm text-gray-600 mb-4">
            下一步：<span className="text-primary font-medium">等待合約簽署</span>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-2">
          {status === "forming" || status === "ready" ? (
            <>
              <Button variant="outline" className="flex-1" asChild>
                <Link to={`/lobby/${room.id}?from=teams`}>進入房間</Link>
              </Button>
              <Button
                variant="ghost"
                className="text-red-600 hover:text-red-700 hover:bg-red-50"
                onClick={onLeaveTeam}
              >
                退出隊伍
              </Button>
            </>
          ) : status === "applied" || status === "shortlisted" ? (
            <Button variant="outline" className="w-full" asChild>
              <Link to={`/lobby/${room.id}?from=teams`}>查看投標詳情</Link>
            </Button>
          ) : status === "selected" ? (
            <Button className="w-full" asChild>
              <Link to={`/projects/${room.target_project_id}/room`}>
                進入專案房間
              </Link>
            </Button>
          ) : null}
        </div>
      </CardContent>
    </Card>
  );
}
