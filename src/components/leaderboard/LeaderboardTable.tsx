import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { RankBadge, RankTier } from "./RankBadge";
import { Badge } from "@/components/ui/badge";

interface LeaderboardUser {
  id: string;
  position: number;
  name: string;
  avatarUrl?: string;
  rank: RankTier;
  points: number;
  onTimeRate: number;
  completedProjects: number;
  skills?: string[];
}

interface LeaderboardTableProps {
  users: LeaderboardUser[];
  showSkills?: boolean;
}

export function LeaderboardTable({ users, showSkills = false }: LeaderboardTableProps) {
  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[60px]">排名</TableHead>
            <TableHead>用戶</TableHead>
            <TableHead className="w-[120px]">牌位</TableHead>
            <TableHead className="w-[100px] text-right">積分</TableHead>
            {showSkills && <TableHead className="w-[200px]">技能</TableHead>}
            <TableHead className="w-[80px] text-right">準時率</TableHead>
            <TableHead className="w-[100px] text-right">完成專案</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.map((user) => (
            <TableRow
              key={user.id}
              className="cursor-pointer hover:bg-muted/50 transition-colors"
            >
              <TableCell className="font-semibold text-muted-foreground">
                #{user.position}
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-3">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={user.avatarUrl} alt={user.name} />
                    <AvatarFallback className="text-xs">
                      {user.name.slice(0, 2)}
                    </AvatarFallback>
                  </Avatar>
                  <span className="font-medium text-foreground">{user.name}</span>
                </div>
              </TableCell>
              <TableCell>
                <RankBadge rank={user.rank} size="sm" />
              </TableCell>
              <TableCell className="text-right font-semibold">
                {user.points.toLocaleString()}
              </TableCell>
              {showSkills && (
                <TableCell>
                  <div className="flex flex-wrap gap-1">
                    {user.skills?.slice(0, 3).map((skill) => (
                      <Badge key={skill} variant="secondary" className="text-xs">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </TableCell>
              )}
              <TableCell className="text-right text-muted-foreground">
                {user.onTimeRate}%
              </TableCell>
              <TableCell className="text-right text-muted-foreground">
                {user.completedProjects}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
