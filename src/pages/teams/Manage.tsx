import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import {
  ChevronRight,
  AlertTriangle,
  RefreshCw,
  Check,
  Circle,
  DollarSign,
  Clock,
  Users,
  UserMinus,
} from "lucide-react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { RoleSlot } from "@/components/lobby/RoleSlot";
import {
  LobbyRoom,
  LobbyRoomMember,
  FreelancerRole,
  RankTier,
  rankTierLabels,
  rankTierEmoji,
  freelancerRoleLabels,
} from "@/types/lobby";

// Mock data
const mockRoom: LobbyRoom = {
  id: "1",
  name: "電商平台全端開發",
  description: "",
  target_project_id: "proj-1",
  owner_id: "me",
  status: "full",
  visibility: "public",
  min_rank_tier: "gold",
  min_on_time_rate: 90,
  min_first_pass_rate: 85,
  created_at: "2026-01-20T10:00:00Z",
  updated_at: new Date().toISOString(),
  target_project: {
    id: "proj-1",
    title: "電商後台管理系統",
    budget_min: 150000,
    budget_max: 200000,
    duration_weeks: 8,
  },
  roles: [
    { id: "r1", room_id: "1", role: "frontend" as FreelancerRole, headcount: 1, min_rank_tier: "gold" as RankTier, min_on_time_rate: 90, profit_share_percentage: 25 },
    { id: "r2", room_id: "1", role: "backend" as FreelancerRole, headcount: 1, min_rank_tier: "gold" as RankTier, min_on_time_rate: 90, profit_share_percentage: 30 },
    { id: "r3", room_id: "1", role: "ui_ux" as FreelancerRole, headcount: 1, min_rank_tier: "silver" as RankTier, min_on_time_rate: 85, profit_share_percentage: 20 },
    { id: "r4", room_id: "1", role: "qa" as FreelancerRole, headcount: 1, min_rank_tier: "bronze" as RankTier, min_on_time_rate: 80, profit_share_percentage: 15 },
    { id: "r5", room_id: "1", role: "pm" as FreelancerRole, headcount: 1, min_rank_tier: "silver" as RankTier, min_on_time_rate: 85, profit_share_percentage: 10 },
  ],
  members: [
    { id: "m1", room_id: "1", user_id: "me", role: "frontend" as FreelancerRole, is_ready: true, joined_at: new Date().toISOString(), profile: { display_name: "Alice", avatar_url: null }, freelancer_profile: { rank_tier: "diamond" as RankTier, on_time_rate: 98 } },
    { id: "m2", room_id: "1", user_id: "user-2", role: "backend" as FreelancerRole, is_ready: true, joined_at: new Date().toISOString(), profile: { display_name: "Bob", avatar_url: null }, freelancer_profile: { rank_tier: "platinum" as RankTier, on_time_rate: 96 } },
    { id: "m3", room_id: "1", user_id: "user-3", role: "ui_ux" as FreelancerRole, is_ready: true, joined_at: new Date().toISOString(), profile: { display_name: "Carol", avatar_url: null }, freelancer_profile: { rank_tier: "gold" as RankTier, on_time_rate: 94 } },
    { id: "m4", room_id: "1", user_id: "user-4", role: "qa" as FreelancerRole, is_ready: false, joined_at: new Date().toISOString(), profile: { display_name: "David", avatar_url: null }, freelancer_profile: { rank_tier: "gold" as RankTier, on_time_rate: 92 } },
    { id: "m5", room_id: "1", user_id: "user-5", role: "pm" as FreelancerRole, is_ready: true, joined_at: new Date().toISOString(), profile: { display_name: "Emma", avatar_url: null }, freelancer_profile: { rank_tier: "silver" as RankTier, on_time_rate: 90 } },
  ],
};

const mockBids = [
  {
    id: "bid-1",
    submitted_at: "2026-01-20T10:00:00Z",
    amount: 140000,
    status: "pending",
  },
];

const rankOptions: RankTier[] = ["iron", "bronze", "silver", "gold", "platinum", "diamond"];
const onTimeRateOptions = [0, 70, 80, 85, 90, 95];
const firstPassRateOptions = [0, 70, 75, 80, 85, 90];

export default function TeamsManage() {
  const { id } = useParams();
  const [room, setRoom] = useState<LobbyRoom>(mockRoom);
  const [minRankTier, setMinRankTier] = useState<RankTier>(room.min_rank_tier);
  const [minOnTimeRate, setMinOnTimeRate] = useState(room.min_on_time_rate);
  const [minFirstPassRate, setMinFirstPassRate] = useState(room.min_first_pass_rate);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    document.title = `隊伍管理 - ${room.name} - TrustCase`;
  }, [room.name]);

  const readyCount = room.members?.filter((m) => m.is_ready).length || 0;
  const totalMembers = room.members?.length || 0;
  const allReady = readyCount === totalMembers && totalMembers > 0;

  const handleSaveSettings = async () => {
    setIsSaving(true);
    await new Promise((resolve) => setTimeout(resolve, 500));
    setRoom({
      ...room,
      min_rank_tier: minRankTier,
      min_on_time_rate: minOnTimeRate,
      min_first_pass_rate: minFirstPassRate,
    });
    setIsSaving(false);
  };

  const handleKickMember = (memberId: string) => {
    console.log("Kick member:", memberId);
  };

  const handleDisbandTeam = () => {
    console.log("Disband team");
  };

  const bidAmount = mockBids[0]?.amount || room.target_project?.budget_min || 0;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-1">
        {/* Breadcrumb */}
        <div className="bg-background border-b border-gray-200">
          <div className="container-tight py-3">
            <nav className="flex items-center gap-2 text-sm text-gray-500">
              <Link to="/teams" className="hover:text-primary">
                我的隊伍
              </Link>
              <ChevronRight className="w-4 h-4" />
              <span className="text-gray-900">隊伍管理</span>
            </nav>
          </div>
        </div>

        {/* Page Header */}
        <div className="bg-background border-b border-gray-200">
          <div className="container-tight py-6">
            <h1 className="text-h2 text-gray-900">隊伍管理 - {room.name}</h1>
          </div>
        </div>

        {/* Content */}
        <div className="container-tight py-8">
          <div className="grid gap-6 lg:grid-cols-3">
            {/* Left Column */}
            <div className="lg:col-span-2 space-y-6">
              {/* Members Table */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Users className="w-5 h-5" />
                    成員 / 角色 / 權限
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>角色</TableHead>
                        <TableHead>成員</TableHead>
                        <TableHead>牌位</TableHead>
                        <TableHead>準時率</TableHead>
                        <TableHead>分潤</TableHead>
                        <TableHead>操作</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {room.roles?.map((roleSlot) => {
                        const member = room.members?.find(
                          (m) => m.role === roleSlot.role
                        );
                        const isOwner = member?.user_id === room.owner_id;

                        return (
                          <TableRow key={roleSlot.id}>
                            <TableCell>
                              <RoleSlot
                                role={roleSlot.role}
                                filled={!!member}
                                member={member}
                                size="sm"
                              />
                            </TableCell>
                            <TableCell>
                              {member ? (
                                <div className="flex items-center gap-2">
                                  <Avatar className="h-6 w-6">
                                    <AvatarImage src={member.profile?.avatar_url || undefined} />
                                    <AvatarFallback className="text-xs">
                                      {member.profile?.display_name?.[0]}
                                    </AvatarFallback>
                                  </Avatar>
                                  <span className="font-medium">
                                    @{member.profile?.display_name}
                                  </span>
                                  {isOwner && (
                                    <span className="text-xs text-gray-500">(你)</span>
                                  )}
                                </div>
                              ) : (
                                <span className="text-gray-400">[缺口]</span>
                              )}
                            </TableCell>
                            <TableCell>
                              {member ? (
                                <span>
                                  {rankTierEmoji[member.freelancer_profile?.rank_tier || "iron"]}{" "}
                                  {rankTierLabels[member.freelancer_profile?.rank_tier || "iron"]}
                                </span>
                              ) : (
                                "-"
                              )}
                            </TableCell>
                            <TableCell>
                              {member ? `${member.freelancer_profile?.on_time_rate}%` : "-"}
                            </TableCell>
                            <TableCell>{roleSlot.profit_share_percentage}%</TableCell>
                            <TableCell>
                              {member ? (
                                isOwner ? (
                                  <Badge variant="outline">房主</Badge>
                                ) : (
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="text-red-600 hover:text-red-700"
                                    onClick={() => handleKickMember(member.id)}
                                  >
                                    <UserMinus className="w-4 h-4" />
                                    踢出
                                  </Button>
                                )
                              ) : null}
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>

              {/* Threshold Settings */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">門檻調整</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid gap-4 md:grid-cols-3">
                    <div className="space-y-2">
                      <Label>最低牌位</Label>
                      <Select
                        value={minRankTier}
                        onValueChange={(v) => setMinRankTier(v as RankTier)}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {rankOptions.map((r) => (
                            <SelectItem key={r} value={r}>
                              {rankTierEmoji[r]} {rankTierLabels[r]}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>最低準時率</Label>
                      <Select
                        value={String(minOnTimeRate)}
                        onValueChange={(v) => setMinOnTimeRate(parseInt(v))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {onTimeRateOptions.map((r) => (
                            <SelectItem key={r} value={String(r)}>
                              {r}%
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>最低一次驗收率</Label>
                      <Select
                        value={String(minFirstPassRate)}
                        onValueChange={(v) => setMinFirstPassRate(parseInt(v))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {firstPassRateOptions.map((r) => (
                            <SelectItem key={r} value={String(r)}>
                              {r}%
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <Button onClick={handleSaveSettings} disabled={isSaving}>
                    {isSaving ? "儲存中..." : "儲存變更"}
                  </Button>
                </CardContent>
              </Card>

              {/* Profit Share */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <DollarSign className="w-5 h-5" />
                    分潤規則
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>角色</TableHead>
                        <TableHead>分潤比例</TableHead>
                        <TableHead>預估收入（基於 ${bidAmount.toLocaleString()}）</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {room.roles?.map((roleSlot) => (
                        <TableRow key={roleSlot.id}>
                          <TableCell>{freelancerRoleLabels[roleSlot.role]}</TableCell>
                          <TableCell>{roleSlot.profit_share_percentage}%</TableCell>
                          <TableCell>
                            NT$ {Math.round(bidAmount * (roleSlot.profit_share_percentage / 100)).toLocaleString()}
                          </TableCell>
                        </TableRow>
                      ))}
                      <TableRow className="font-medium">
                        <TableCell>總計</TableCell>
                        <TableCell>100%</TableCell>
                        <TableCell>NT$ {bidAmount.toLocaleString()}</TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </div>

            {/* Right Column */}
            <div className="space-y-6">
              {/* Ready Check */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Ready Check</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm text-gray-600">
                    狀態：{readyCount}/{totalMembers} 已準備
                  </p>

                  <div className="space-y-3">
                    {room.members?.map((member) => (
                      <div
                        key={member.id}
                        className="flex items-center justify-between p-2 bg-gray-50 rounded"
                      >
                        <span className="text-sm">
                          @{member.profile?.display_name}
                        </span>
                        {member.is_ready ? (
                          <span className="flex items-center gap-1 text-green-600 text-sm">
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
                    ))}
                  </div>

                  <Button variant="outline" className="w-full">
                    <RefreshCw className="w-4 h-4 mr-2" />
                    發起 Ready Check 通知
                  </Button>
                </CardContent>
              </Card>

              {/* Bid History */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Clock className="w-5 h-5" />
                    投標紀錄
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {mockBids.length > 0 ? (
                    <div className="space-y-2">
                      {mockBids.map((bid) => (
                        <div
                          key={bid.id}
                          className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                        >
                          <div>
                            <p className="text-sm font-medium">
                              投標 #{bid.id.split("-")[1]}
                            </p>
                            <p className="text-xs text-gray-500">
                              {new Date(bid.submitted_at).toLocaleDateString()}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-medium">
                              NT$ {bid.amount.toLocaleString()}
                            </p>
                            <Badge variant="outline" className="text-xs">
                              等待中
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-gray-500">尚無投標紀錄</p>
                  )}
                </CardContent>
              </Card>

              {/* Danger Zone */}
              <Card className="border-red-200">
                <CardHeader>
                  <CardTitle className="text-lg text-red-600 flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5" />
                    危險操作
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="destructive" className="w-full">
                        解散隊伍
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>確定要解散隊伍嗎？</AlertDialogTitle>
                        <AlertDialogDescription>
                          此操作無法復原。所有成員將被移除，隊伍資料將被刪除。
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>取消</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={handleDisbandTeam}
                          className="bg-red-600 hover:bg-red-700"
                        >
                          確定解散
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
