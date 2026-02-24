import { Link } from "react-router-dom";
import { Heart, Clock, DollarSign, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ProjectStatusBadge } from "./ProjectStatusBadge";
import { formatDistanceToNow } from "date-fns";
import { zhTW } from "date-fns/locale";
import { cn } from "@/lib/utils";
import type { Project } from "@/types/projects";
import { projectTypeLabels } from "@/types/projects";

interface ProjectCardProps {
  project: Project;
  onFavorite?: (projectId: string) => void;
  showActions?: boolean;
}

export function ProjectCard({ project, onFavorite, showActions = true }: ProjectCardProps) {
  const formatBudget = () => {
    if (project.budget_min && project.budget_max) {
      return `NT$ ${project.budget_min.toLocaleString()} - ${project.budget_max.toLocaleString()}`;
    }
    if (project.budget_min) {
      return `NT$ ${project.budget_min.toLocaleString()} 起`;
    }
    return "開放報價";
  };

  return (
    <div className="border border-border rounded-xl p-5 bg-card hover:shadow-md transition-shadow card-hover">
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <ProjectStatusBadge status={project.status} />
          {project.project_type === "team" && (
            <Badge variant="secondary" className="bg-purple-100 text-purple-700">
              <Users className="w-3 h-3 mr-1" />
              {projectTypeLabels[project.project_type]}
            </Badge>
          )}
        </div>
        {showActions && (
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={() => onFavorite?.(project.id)}
          >
            <Heart
              className={cn(
                "w-4 h-4",
                project.is_favorited
                  ? "fill-red-500 text-red-500"
                  : "text-gray-400"
              )}
            />
          </Button>
        )}
      </div>

      {/* Title & Client */}
      <Link to={`/projects/${project.id}`} className="block group">
        <h3 className="font-semibold text-lg text-gray-900 mb-1 group-hover:text-primary-600 transition-colors line-clamp-1">
          {project.title}
        </h3>
      </Link>
      
      <div className="flex items-center gap-2 text-sm text-gray-500 mb-3">
        <span>
          {project.is_anonymous
            ? "匿名案主"
            : project.client?.display_name || "未知"}
        </span>
        <span>·</span>
        <span>
          發布於{" "}
          {formatDistanceToNow(new Date(project.created_at), {
            addSuffix: true,
            locale: zhTW,
          })}
        </span>
        {project.bid_count !== undefined && (
          <>
            <span>·</span>
            <span>已收到 {project.bid_count} 個投標</span>
          </>
        )}
      </div>

      {/* Description */}
      <p className="text-gray-600 text-sm mb-4 line-clamp-2">
        {project.description}
      </p>

      {/* Budget & Duration */}
      <div className="flex items-center gap-4 text-sm mb-4">
        <div className="flex items-center gap-1 text-gray-700">
          <DollarSign className="w-4 h-4 text-primary-600" />
          <span className="font-medium">{formatBudget()}</span>
        </div>
        {project.duration_weeks && (
          <div className="flex items-center gap-1 text-gray-700">
            <Clock className="w-4 h-4 text-primary-600" />
            <span>{project.duration_weeks} 週</span>
          </div>
        )}
      </div>

      {/* Skills */}
      {project.skills && project.skills.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {project.skills.slice(0, 4).map((skill) => (
            <Badge key={skill} variant="secondary" className="text-xs">
              {skill}
            </Badge>
          ))}
          {project.skills.length > 4 && (
            <Badge variant="secondary" className="text-xs">
              +{project.skills.length - 4}
            </Badge>
          )}
        </div>
      )}

      {/* View Details Link */}
      <div className="mt-4 pt-4 border-t border-border">
        <Link
          to={`/projects/${project.id}`}
          className="text-sm text-primary-600 font-medium hover:underline"
        >
          查看詳情 →
        </Link>
      </div>
    </div>
  );
}
