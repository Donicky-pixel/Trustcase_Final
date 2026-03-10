import { Link } from "react-router-dom";
import { Clock, CheckCircle, Package, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface TalentCardProps {
  id: string;
  userId: string;
  displayName: string;
  avatarUrl?: string;
  role: string;
  location?: string;
  rankTier: string;
  skills: string[];
  onTimeRate: number;
  firstPassRate: number;
  completedProjects: number;
  averageRating: number;
  totalReviews: number;
  isAvailable?: boolean;
}

const roleLabels: Record<string, string> = {
  frontend: "Frontend",
  backend: "Backend",
  fullstack: "Full-stack",
  ui_ux: "UI/UX",
  pm: "PM",
  devops: "DevOps",
  qa: "QA",
};

const rankConfig: Record<string, { label: string; color: string; bgColor: string }> = {
  iron: { label: "鐵牌", color: "text-rank-iron", bgColor: "bg-rank-iron/10" },
  bronze: { label: "銅牌", color: "text-rank-bronze", bgColor: "bg-rank-bronze/10" },
  silver: { label: "銀牌", color: "text-rank-silver", bgColor: "bg-rank-silver/10" },
  gold: { label: "金牌", color: "text-rank-gold", bgColor: "bg-rank-gold/10" },
  platinum: { label: "白金", color: "text-rank-platinum", bgColor: "bg-rank-platinum/10" },
  diamond: { label: "鑽石", color: "text-rank-diamond", bgColor: "bg-rank-diamond/10" },
  master: { label: "大師", color: "text-rank-master", bgColor: "bg-rank-master/10" },
  grandmaster: { label: "宗師", color: "text-rank-grandmaster", bgColor: "bg-gray-900/10" },
};

export function TalentCard({
  id,
  userId,
  displayName,
  avatarUrl,
  role,
  location,
  rankTier,
  skills,
  onTimeRate,
  firstPassRate,
  completedProjects,
  averageRating,
  totalReviews,
  isAvailable = true,
}: TalentCardProps) {
  const rank = rankConfig[rankTier] || rankConfig.iron;

  return (
    <div className="bg-card rounded-xl p-6 shadow-card border border-gray-100 card-hover flex flex-col items-center text-center">
      {/* Avatar & Rank */}
      <div className="relative mb-4">
        <div className="w-16 h-16 rounded-full bg-gray-200 overflow-hidden">
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt={displayName}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-primary-100 flex items-center justify-center">
              <span className="text-2xl font-bold text-primary-600">
                {displayName?.[0]?.toUpperCase() || "?"}
              </span>
            </div>
          )}
        </div>
        {isAvailable && (
          <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-success rounded-full border-2 border-white" />
        )}
      </div>

      {/* Rank Badge */}
      <Badge className={cn("mb-3", rank.bgColor, rank.color)}>
        {rank.label}
      </Badge>

      {/* Name & Role */}
      <h3 className="text-h4 text-gray-900 mb-1">{displayName}</h3>
      <p className="text-body-sm text-gray-500 mb-4">
        {roleLabels[role] || role}
        {location && ` · ${location}`}
      </p>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 w-full mb-4 text-body-sm">
        <div className="flex items-center gap-1.5 justify-center">
          <Clock className="w-4 h-4 text-gray-400" />
          <span className="text-gray-900">準時率 {onTimeRate}%</span>
        </div>
        <div className="flex items-center gap-1.5 justify-center">
          <CheckCircle className="w-4 h-4 text-gray-400" />
          <span className="text-gray-900">一次通過 {firstPassRate}%</span>
        </div>
        <div className="flex items-center gap-1.5 justify-center">
          <Package className="w-4 h-4 text-gray-400" />
          <span className="text-gray-900">完成 {completedProjects} 案</span>
        </div>
        <div className="flex items-center gap-1.5 justify-center">
          <Star className="w-4 h-4 text-warning" />
          <span className="text-gray-900">
            {averageRating.toFixed(1)} ({totalReviews} 評)
          </span>
        </div>
      </div>

      {/* Skills */}
      <div className="flex flex-wrap justify-center gap-1.5 mb-4">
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

      {/* CTA */}
      <Button variant="outline" className="w-full mt-auto" asChild>
        <Link to={`/talents/${id}`}>查看資料</Link>
      </Button>
    </div>
  );
}
