import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { RankBadge, RankTier } from "./RankBadge";
import { Crown } from "lucide-react";
import { cn } from "@/lib/utils";

interface TopUser {
  id: string;
  name: string;
  avatarUrl?: string;
  rank: RankTier;
  points: number;
}

interface TopPodiumProps {
  users: TopUser[];
}

export function TopPodium({ users }: TopPodiumProps) {
  if (users.length < 3) return null;

  const [first, second, third] = users;

  const podiumOrder = [
    { user: second, position: 2, medal: "🥈", ringColor: "ring-gray-400", size: "h-16 w-16" },
    { user: first, position: 1, medal: "🥇", ringColor: "ring-yellow-400", size: "h-20 w-20" },
    { user: third, position: 3, medal: "🥉", ringColor: "ring-amber-600", size: "h-16 w-16" },
  ];

  return (
    <div className="flex items-end justify-center gap-4 md:gap-8 py-8">
      {podiumOrder.map(({ user, position, medal, ringColor, size }) => (
        <div
          key={user.id}
          className={cn(
            "flex flex-col items-center text-center transition-transform hover:-translate-y-1",
            position === 1 && "order-2 md:order-2",
            position === 2 && "order-1 md:order-1",
            position === 3 && "order-3 md:order-3"
          )}
        >
          {/* Crown for 1st place */}
          {position === 1 && (
            <Crown className="h-8 w-8 text-yellow-500 mb-2 animate-pulse" />
          )}
          
          {/* Medal */}
          <span className="text-2xl md:text-3xl mb-2">{medal}</span>
          
          {/* Avatar */}
          <div className={cn("relative mb-3", position === 1 && "mb-4")}>
            <Avatar className={cn(size, "ring-4", ringColor)}>
              <AvatarImage src={user.avatarUrl} alt={user.name} />
              <AvatarFallback className="text-lg font-semibold">
                {user.name.slice(0, 2)}
              </AvatarFallback>
            </Avatar>
            {position === 1 && (
              <div className="absolute inset-0 rounded-full bg-yellow-400/20 animate-ping" />
            )}
          </div>
          
          {/* Name */}
          <p className={cn(
            "font-semibold text-foreground mb-1",
            position === 1 ? "text-lg" : "text-base"
          )}>
            {user.name}
          </p>
          
          {/* Rank Badge */}
          <RankBadge rank={user.rank} size={position === 1 ? "md" : "sm"} />
          
          {/* Points */}
          <p className="text-sm text-muted-foreground mt-1">
            {user.points.toLocaleString()} RP
          </p>
          
          {/* Podium Base */}
          <div
            className={cn(
              "mt-4 rounded-t-lg flex items-center justify-center",
              position === 1 && "bg-gradient-to-b from-yellow-400 to-yellow-500 w-24 h-20 md:w-28 md:h-24",
              position === 2 && "bg-gradient-to-b from-gray-300 to-gray-400 w-20 h-14 md:w-24 md:h-16",
              position === 3 && "bg-gradient-to-b from-amber-500 to-amber-600 w-20 h-10 md:w-24 md:h-12"
            )}
          >
            <span className="text-2xl md:text-3xl font-bold text-white/90">#{position}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
