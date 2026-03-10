import { Link } from "react-router-dom";
import { Heart, Calendar, DollarSign, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface ProjectCardProps {
  id: string;
  title: string;
  description: string;
  clientName?: string;
  isAnonymous?: boolean;
  createdAt: string;
  budgetMin?: number;
  budgetMax?: number;
  durationWeeks?: number;
  skills: string[];
  status: string;
  isFavorited?: boolean;
  onFavoriteClick?: () => void;
}

const statusLabels: Record<string, { label: string; variant: "default" | "secondary" | "destructive" }> = {
  matching: { label: "配對中", variant: "default" },
  in_progress: { label: "進行中", variant: "secondary" },
  completed: { label: "已完成", variant: "secondary" },
  cancelled: { label: "已截止", variant: "destructive" },
};

function formatBudget(min?: number, max?: number): string {
  if (!min && !max) return "待議";
  if (min && max) {
    return `NT$ ${min.toLocaleString()} - ${max.toLocaleString()}`;
  }
  if (min) return `NT$ ${min.toLocaleString()} 起`;
  if (max) return `NT$ ${max.toLocaleString()} 以內`;
  return "待議";
}

function formatTimeAgo(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  
  if (diffDays === 0) return "今天發布";
  if (diffDays === 1) return "昨天發布";
  if (diffDays < 7) return `${diffDays} 天前發布`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} 週前發布`;
  return `${Math.floor(diffDays / 30)} 個月前發布`;
}

export function ProjectCard({
  id,
  title,
  description,
  clientName,
  isAnonymous = true,
  createdAt,
  budgetMin,
  budgetMax,
  durationWeeks,
  skills,
  status,
  isFavorited = false,
  onFavoriteClick,
}: ProjectCardProps) {
  const statusInfo = statusLabels[status] || statusLabels.matching;

  return (
    <div className="bg-card rounded-xl p-6 shadow-card border border-gray-100 card-hover flex flex-col h-full">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <Badge variant={statusInfo.variant}>{statusInfo.label}</Badge>
        <button
          onClick={onFavoriteClick}
          className={cn(
            "p-2 rounded-full transition-colors",
            isFavorited
              ? "text-error bg-error/10"
              : "text-gray-400 hover:text-error hover:bg-error/10"
          )}
          aria-label={isFavorited ? "取消收藏" : "加入收藏"}
        >
          <Heart className={cn("w-5 h-5", isFavorited && "fill-current")} />
        </button>
      </div>

      {/* Content */}
      <div className="flex-1">
        <h3 className="text-h4 text-gray-900 mb-1 line-clamp-2">{title}</h3>
        <p className="text-caption text-gray-500 mb-3">
          {isAnonymous ? "匿名案主" : clientName} · {formatTimeAgo(createdAt)}
        </p>
        <p className="text-body-sm text-gray-600 line-clamp-2 mb-4">
          {description}
        </p>

        {/* Meta */}
        <div className="space-y-2 mb-4">
          <div className="flex items-center gap-2 text-body-sm">
            <DollarSign className="w-4 h-4 text-gray-400" />
            <span className="font-mono text-gray-900">
              {formatBudget(budgetMin, budgetMax)}
            </span>
          </div>
          {durationWeeks && (
            <div className="flex items-center gap-2 text-body-sm">
              <Calendar className="w-4 h-4 text-gray-400" />
              <span className="text-gray-600">預計 {durationWeeks} 週</span>
            </div>
          )}
        </div>

        {/* Skills */}
        <div className="flex flex-wrap gap-1.5 mb-4">
          {skills.slice(0, 3).map((skill) => (
            <Badge key={skill} variant="secondary" className="text-caption">
              {skill}
            </Badge>
          ))}
          {skills.length > 3 && (
            <Badge variant="secondary" className="text-caption">
              +{skills.length - 3}
            </Badge>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="pt-4 border-t border-gray-100">
        <Button variant="outline" className="w-full" asChild>
          <Link to={`/projects/${id}`}>查看詳情</Link>
        </Button>
      </div>
    </div>
  );
}