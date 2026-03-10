import { Check, Circle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { LobbyRoomMember } from "@/types/lobby";

interface ReadyCheckPanelProps {
  members: LobbyRoomMember[];
  ownerId: string;
  currentUserId: string;
  isOwner: boolean;
  onToggleReady: () => void;
  onResetReadyCheck: () => void;
  onSubmitBid: () => void;
}

export function ReadyCheckPanel({
  members,
  ownerId,
  currentUserId,
  isOwner,
  onToggleReady,
  onResetReadyCheck,
  onSubmitBid,
}: ReadyCheckPanelProps) {
  const readyCount = members.filter((m) => m.is_ready).length;
  const allReady = members.length > 0 && readyCount === members.length;
  const currentMember = members.find((m) => m.user_id === currentUserId);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Ready Check 狀態</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Member ready status */}
        <div className="space-y-3">
          {members.map((member) => (
            <div
              key={member.id}
              className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
            >
              <div className="flex items-center gap-3">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={member.profile?.avatar_url || undefined} />
                  <AvatarFallback>
                    {member.profile?.display_name?.[0] || "?"}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <span className="text-sm font-medium">
                    @{member.profile?.display_name || "成員"}
                  </span>
                  {member.user_id === ownerId && (
                    <span className="ml-2 text-xs text-gray-500">(房主)</span>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2">
                {member.is_ready ? (
                  <span className="flex items-center gap-1 text-green-600 text-sm font-medium">
                    <Check className="w-4 h-4" />
                    已準備
                  </span>
                ) : (
                  <span className="flex items-center gap-1 text-gray-400 text-sm">
                    <Circle className="w-4 h-4" />
                    等待中
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Status summary */}
        <div className="text-center text-sm text-gray-600">
          {allReady
            ? "全員已準備，可以送出投標！"
            : `${readyCount}/${members.length} 已準備`}
        </div>

        {/* Actions */}
        <div className="flex flex-col gap-2">
          {currentMember && (
            <Button
              variant={currentMember.is_ready ? "outline" : "default"}
              onClick={onToggleReady}
              className="w-full"
            >
              {currentMember.is_ready ? "取消準備" : "標記為準備完成"}
            </Button>
          )}

          {isOwner && (
            <>
              <Button
                variant="outline"
                onClick={onResetReadyCheck}
                className="w-full"
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                重新發起 Ready Check
              </Button>
              <Button
                onClick={onSubmitBid}
                disabled={!allReady}
                className="w-full"
              >
                送出隊伍投標
              </Button>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
