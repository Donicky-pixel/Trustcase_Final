import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { BidStatusBadge } from "./BidStatusBadge";
import { RankBadge } from "@/components/leaderboard/RankBadge";
import { formatDistanceToNow } from "date-fns";
import { zhTW } from "date-fns/locale";
import { Clock, CheckCircle, ExternalLink } from "lucide-react";
import type { Bid, RankTier } from "@/types/projects";

interface BidCardProps {
  bid: Bid;
  onAccept?: (bidId: string) => void;
  onReject?: (bidId: string) => void;
  onShortlist?: (bidId: string) => void;
  isClientView?: boolean;
}

export function BidCard({
  bid,
  onAccept,
  onReject,
  onShortlist,
  isClientView = false,
}: BidCardProps) {
  const freelancer = bid.freelancer;
  const initials = freelancer?.display_name
    ?.split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase() || "?";

  return (
    <div className="border border-border rounded-lg p-5 bg-card">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <Avatar className="h-12 w-12">
            <AvatarImage src={freelancer?.avatar_url || undefined} />
            <AvatarFallback className="bg-primary-100 text-primary-600">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-medium text-gray-900">
                {freelancer?.display_name || "匿名接案者"}
              </span>
              {freelancer?.rank_tier && (
                <RankBadge rank={freelancer.rank_tier as RankTier} size="sm" showLabel={false} />
              )}
            </div>
            <div className="flex items-center gap-3 text-xs text-gray-500 mt-0.5">
              {freelancer?.on_time_rate !== undefined && (
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  準時率 {(freelancer.on_time_rate * 100).toFixed(0)}%
                </span>
              )}
              {freelancer?.completed_projects !== undefined && (
                <span className="flex items-center gap-1">
                  <CheckCircle className="w-3 h-3" />
                  已完成 {freelancer.completed_projects} 個案件
                </span>
              )}
            </div>
          </div>
        </div>
        <BidStatusBadge status={bid.status} />
      </div>

      {/* Bid Details */}
      <div className="grid grid-cols-2 gap-4 mb-4 p-3 bg-gray-50 rounded-lg">
        <div>
          <p className="text-xs text-gray-500">報價金額</p>
          <p className="font-semibold text-gray-900">
            NT$ {bid.proposed_amount.toLocaleString()}
          </p>
        </div>
        <div>
          <p className="text-xs text-gray-500">預估工期</p>
          <p className="font-semibold text-gray-900">
            {bid.proposed_duration_weeks} 週
          </p>
        </div>
      </div>

      {/* Proposal Summary */}
      <div className="mb-4">
        <p className="text-sm text-gray-600 line-clamp-3">
          {bid.proposal_summary}
        </p>
      </div>

      {/* Portfolio Links */}
      {bid.portfolio_links && bid.portfolio_links.length > 0 && (
        <div className="mb-4">
          <p className="text-xs text-gray-500 mb-2">相關作品</p>
          <div className="flex flex-wrap gap-2">
            {bid.portfolio_links.map((link, idx) => (
              <a
                key={idx}
                href={link}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs text-primary-600 hover:underline"
              >
                <ExternalLink className="w-3 h-3" />
                作品 {idx + 1}
              </a>
            ))}
          </div>
        </div>
      )}

      {/* Timestamp */}
      <p className="text-xs text-gray-400 mb-4">
        投標於{" "}
        {formatDistanceToNow(new Date(bid.created_at), {
          addSuffix: true,
          locale: zhTW,
        })}
        {bid.viewed_at && " · 已查看"}
      </p>

      {/* Actions (Client View) */}
      {isClientView && bid.status === "pending" && (
        <div className="flex items-center gap-2 pt-4 border-t border-border">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onShortlist?.(bid.id)}
          >
            加入候選
          </Button>
          <Button
            variant="default"
            size="sm"
            onClick={() => onAccept?.(bid.id)}
          >
            接受投標
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="text-gray-500"
            onClick={() => onReject?.(bid.id)}
          >
            拒絕
          </Button>
        </div>
      )}
    </div>
  );
}
