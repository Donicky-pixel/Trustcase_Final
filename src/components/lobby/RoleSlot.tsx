import { cn } from "@/lib/utils";
import {
  FreelancerRole,
  freelancerRoleLabels,
  freelancerRoleIcons,
  freelancerRoleColors,
  LobbyRoomMember,
} from "@/types/lobby";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface RoleSlotProps {
  role: FreelancerRole;
  filled: boolean;
  member?: LobbyRoomMember;
  isVacancy?: boolean;
  onClick?: () => void;
  size?: "sm" | "md";
}

export function RoleSlot({
  role,
  filled,
  member,
  isVacancy = false,
  onClick,
  size = "md",
}: RoleSlotProps) {
  const roleIcon = freelancerRoleIcons[role];
  const roleLabel = freelancerRoleLabels[role];
  const colorClasses = freelancerRoleColors[role];

  const sizeClasses = {
    sm: "px-2 py-1 text-xs gap-1",
    md: "px-3 py-1.5 text-sm gap-2",
  };

  if (filled && member) {
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <div
            className={cn(
              "flex items-center rounded-full border",
              sizeClasses[size],
              colorClasses
            )}
          >
            <span>{roleIcon}</span>
            <span className="font-medium">{roleLabel}</span>
            <span className="text-green-600">✓</span>
          </div>
        </TooltipTrigger>
        <TooltipContent>
          <div className="flex items-center gap-2">
            <Avatar className="h-6 w-6">
              <AvatarImage src={member.profile?.avatar_url || undefined} />
              <AvatarFallback className="text-xs">
                {member.profile?.display_name?.[0] || "?"}
              </AvatarFallback>
            </Avatar>
            <span>{member.profile?.display_name || "成員"}</span>
          </div>
        </TooltipContent>
      </Tooltip>
    );
  }

  return (
    <div
      onClick={onClick}
      className={cn(
        "flex items-center rounded-full border border-dashed",
        sizeClasses[size],
        isVacancy
          ? "border-gray-300 bg-gray-50 text-gray-400 cursor-pointer hover:border-primary hover:bg-primary/5"
          : "border-gray-200 bg-white text-gray-500",
        onClick && "cursor-pointer"
      )}
    >
      <span>{roleIcon}</span>
      <span className="font-medium">{roleLabel}</span>
      <span className="text-gray-400">○</span>
    </div>
  );
}
