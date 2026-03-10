import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { LobbyRoomStatus, lobbyRoomStatusLabels } from "@/types/lobby";

interface RoomStatusBadgeProps {
  status: LobbyRoomStatus;
  className?: string;
}

const statusStyles: Record<LobbyRoomStatus, string> = {
  recruiting: "bg-green-100 text-green-700 border-green-200",
  almost_full: "bg-amber-100 text-amber-700 border-amber-200",
  full: "bg-gray-100 text-gray-700 border-gray-200",
  bidding: "bg-blue-100 text-blue-700 border-blue-200",
  closed: "bg-gray-100 text-gray-500 border-gray-200",
};

export function RoomStatusBadge({ status, className }: RoomStatusBadgeProps) {
  return (
    <Badge
      variant="outline"
      className={cn(statusStyles[status], className)}
    >
      {lobbyRoomStatusLabels[status]}
    </Badge>
  );
}
