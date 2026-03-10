import { cn } from "@/lib/utils";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

export type RankTier = 
  | "iron" 
  | "bronze" 
  | "silver" 
  | "gold" 
  | "platinum" 
  | "diamond" 
  | "master" 
  | "grandmaster";

const rankConfig: Record<RankTier, { label: string; icon: string; color: string; bgColor: string }> = {
  iron: { label: "黑鐵", icon: "🛡️", color: "#71717A", bgColor: "bg-zinc-100" },
  bronze: { label: "青銅", icon: "🥉", color: "#B45309", bgColor: "bg-amber-100" },
  silver: { label: "白銀", icon: "🥈", color: "#6B7280", bgColor: "bg-gray-100" },
  gold: { label: "黃金", icon: "🥇", color: "#CA8A04", bgColor: "bg-yellow-100" },
  platinum: { label: "白金", icon: "💠", color: "#0891B2", bgColor: "bg-cyan-100" },
  diamond: { label: "鑽石", icon: "💎", color: "#7C3AED", bgColor: "bg-purple-100" },
  master: { label: "大師", icon: "🔥", color: "#DC2626", bgColor: "bg-red-100" },
  grandmaster: { label: "宗師", icon: "👑", color: "#000000", bgColor: "bg-gradient-to-r from-yellow-100 to-amber-100" },
};

interface RankBadgeProps {
  rank: RankTier;
  showLabel?: boolean;
  size?: "sm" | "md" | "lg";
}

export function RankBadge({ rank, showLabel = true, size = "md" }: RankBadgeProps) {
  const config = rankConfig[rank];
  
  const sizeClasses = {
    sm: "text-xs px-2 py-0.5",
    md: "text-sm px-2.5 py-1",
    lg: "text-base px-3 py-1.5",
  };

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full font-medium",
            config.bgColor,
            sizeClasses[size]
          )}
          style={{ color: config.color }}
        >
          <span>{config.icon}</span>
          {showLabel && <span>{config.label}</span>}
        </span>
      </TooltipTrigger>
      <TooltipContent>
        <p>{config.label}牌位</p>
      </TooltipContent>
    </Tooltip>
  );
}

export { rankConfig };
