import { Link } from "react-router-dom";
import { Heart, Calendar, DollarSign, Clock, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

// ✅ 這些名稱必須與 Browse.tsx 傳進去的一模一樣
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
  isAiGenerated?: boolean;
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
  if (min && max) return `NT$ ${min.toLocaleString()} - ${max.toLocaleString()}`;
  if (min) return `NT$ ${min.toLocaleString()} 起`;
  return `NT$ ${max?.toLocaleString()} 以內`;
}

function formatTimeAgo(dateString: string): string {
  const date = new Date(dateString);
  const diffDays = Math.floor((new Date().getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays === 0) return "今天發布";
  if (diffDays < 7) return `${diffDays} 天前發布`;
  return `${Math.floor(diffDays / 30)} 個月前發布`;
}

export function ProjectCard({
  id, title, description, clientName, isAnonymous = true, createdAt,
  budgetMin, budgetMax, durationWeeks, skills, status, isFavorited = false,
  isAiGenerated = false, onFavoriteClick,
}: ProjectCardProps) {
  const statusInfo = statusLabels[status] || statusLabels.matching;

  return (
    <div className="bg-card rounded-xl p-6 shadow-card border border-gray-100 card-hover flex flex-col h-full relative overflow-hidden text-left">
      <div className="flex items-start justify-between mb-4">
        <Badge variant={statusInfo.variant}>{statusInfo.label}</Badge>
        <button onClick={(e) => { e.preventDefault(); onFavoriteClick?.(); }} className={cn("p-2 rounded-full transition-colors", isFavorited ? "text-error bg-error/10" : "text-gray-400 hover:text-error hover:bg-error/10")}>
          <Heart className={cn("w-5 h-5", isFavorited && "fill-current")} />
        </button>
      </div>

      <div className="flex-1">
        <h3 className="text-h4 text-gray-900 mb-1 line-clamp-2 font-bold">{title}</h3>
        <p className="text-caption text-gray-500 mb-3">{isAnonymous ? "匿名案主" : clientName} · {formatTimeAgo(createdAt)}</p>
        <p className="text-body-sm text-gray-600 line-clamp-2 mb-4 leading-relaxed">{description}</p>

        <div className="space-y-2 mb-4 text-body-sm">
          <div className="flex items-center gap-2 text-gray-700">
            <DollarSign className="w-4 h-4 text-gray-400" />
            <span>{formatBudget(budgetMin, budgetMax)}</span>
          </div>
          {durationWeeks && (
            <div className="flex items-center gap-2 text-gray-600">
              <Clock className="w-4 h-4 text-gray-400" />
              <span>預計 {durationWeeks} 週</span>
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5 mb-4">
          {skills?.slice(0, 3).map((skill) => (
            <Badge key={skill} variant="secondary" className="text-caption">{skill}</Badge>
          ))}
          {skills && skills.length > 3 && <Badge variant="secondary" className="text-caption">+{skills.length - 3}</Badge>}
        </div>
      </div>

      {/* ✅ 右下角標籤：由 AI 推薦技能 */}
      {isAiGenerated && (
        <div className="absolute bottom-16 right-4 flex items-center gap-1 px-2 py-1 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100 rounded-lg shadow-sm">
          <Sparkles className="w-3 h-3 text-indigo-500 animate-pulse" />
          <span className="text-[10px] font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600">
            由 AI 推薦技能
          </span>
        </div>
      )}

      <div className="pt-4 border-t border-gray-100 mt-auto">
        <Button variant="outline" className="w-full font-bold" asChild><Link to={`/projects/${id}`}>查看詳情</Link></Button>
      </div>
    </div>
  );
}