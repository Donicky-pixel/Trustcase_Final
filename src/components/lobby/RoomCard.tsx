import { Link } from "react-router-dom";
import { Users, Target, DollarSign, Shield, Clock, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { RoomStatusBadge } from "./RoomStatusBadge";
import { RoleSlot } from "./RoleSlot";
import {
  LobbyRoom,
  rankTierLabels,
  rankTierEmoji,
  freelancerRoleLabels,
} from "@/types/lobby";

interface RoomCardProps {
  room: LobbyRoom;
}

export function RoomCard({ room }: RoomCardProps) {
  const ownerRankLabel = room.owner_freelancer_profile
    ? rankTierLabels[room.owner_freelancer_profile.rank_tier]
    : "鐵牌";
  const ownerRankEmoji = room.owner_freelancer_profile
    ? rankTierEmoji[room.owner_freelancer_profile.rank_tier]
    : "⬛";

  // Calculate slots
  const totalSlots = room.roles?.reduce((sum, r) => sum + r.headcount, 0) || 0;
  const filledSlots = room.members?.length || 0;

  // Build profit share string
  const profitShareStr = room.roles
    ?.map((r) => `${freelancerRoleLabels[r.role]} ${r.profit_share_percentage}%`)
    .join(" / ");

  // Min rank requirement
  const minRankLabel = rankTierLabels[room.min_rank_tier];
  const minRankEmoji = rankTierEmoji[room.min_rank_tier];

  return (
    <Card className="card-hover">
      <CardContent className="p-6">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <Target className="w-4 h-4 text-primary flex-shrink-0" />
              <h3 className="text-h4 text-gray-900 truncate">{room.name}</h3>
            </div>
            {room.target_project && (
              <p className="text-body-sm text-gray-500 truncate">
                目標案件：{room.target_project.title}
              </p>
            )}
            {room.target_project && (
              <p className="text-body-sm text-gray-500 mt-1">
                預算：NT$ {(room.target_project.budget_min || 0).toLocaleString()}
                {room.target_project.budget_max && 
                  ` ~ ${room.target_project.budget_max.toLocaleString()}`}
                {room.target_project.duration_weeks && 
                  ` · 工期：${room.target_project.duration_weeks} 週`}
              </p>
            )}
          </div>
          <RoomStatusBadge status={room.status} />
        </div>

        {/* Owner Info */}
        <div className="flex items-center gap-2 text-body-sm text-gray-600 mb-4">
          <User className="w-4 h-4 text-gray-400" />
          <span>房主：</span>
          <span className="text-gray-900">
            @{room.owner_profile?.display_name || "未知"}
          </span>
          <span>·</span>
          <span>
            {ownerRankEmoji} {ownerRankLabel}
          </span>
          {room.owner_freelancer_profile && (
            <>
              <span>·</span>
              <span>準時率 {room.owner_freelancer_profile.on_time_rate}%</span>
            </>
          )}
        </div>

        {/* Members Status */}
        <div className="mb-4">
          <div className="flex items-center gap-2 mb-2">
            <Users className="w-4 h-4 text-gray-400" />
            <span className="text-body-sm text-gray-600">
              成員狀態：{filledSlots}/{totalSlots}
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {room.roles?.map((roleSlot) => {
              const roleMember = room.members?.find(
                (m) => m.role === roleSlot.role
              );
              return (
                <RoleSlot
                  key={roleSlot.id}
                  role={roleSlot.role}
                  filled={!!roleMember}
                  member={roleMember}
                  size="sm"
                />
              );
            })}
          </div>
        </div>

        {/* Profit Share */}
        {profitShareStr && (
          <div className="flex items-start gap-2 text-body-sm text-gray-600 mb-4">
            <DollarSign className="w-4 h-4 text-gray-400 flex-shrink-0 mt-0.5" />
            <span className="break-words">分潤規則：{profitShareStr}</span>
          </div>
        )}

        {/* Requirements */}
        <div className="flex items-center gap-2 text-body-sm text-gray-500 mb-4">
          <Shield className="w-4 h-4" />
          <span>
            門檻：{minRankEmoji} {minRankLabel} 以上
            {room.min_on_time_rate > 0 && ` · 準時率 ≥ ${room.min_on_time_rate}%`}
          </span>
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          <Button variant="outline" className="flex-1" asChild>
            <Link to={`/lobby/${room.id}`}>查看詳情</Link>
          </Button>
          <Button className="flex-1" asChild>
            <Link to={`/lobby/${room.id}?apply=true`}>快速申請</Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
