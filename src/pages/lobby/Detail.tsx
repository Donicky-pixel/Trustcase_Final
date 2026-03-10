import { useState, useEffect } from "react";
import { useParams, Link, useSearchParams, useLocation } from "react-router-dom";
import { format } from "date-fns";
import { zhTW } from "date-fns/locale";
import {
  Users,
  Target,
  DollarSign,
  Shield,
  Clock,
  ExternalLink,
  UserMinus,
  MessageCircle,
  Send,
} from "lucide-react";
import { LobbyRoomLayout } from "@/components/lobby/LobbyRoomLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { RoomStatusBadge } from "@/components/lobby/RoomStatusBadge";
import { RoleSlot } from "@/components/lobby/RoleSlot";
import { ApplyModal } from "@/components/lobby/ApplyModal";
import { ReadyCheckPanel } from "@/components/lobby/ReadyCheckPanel";
import {
  LobbyRoom,
  LobbyRoomMember,
  FreelancerRole,
  RankTier,
  rankTierLabels,
  rankTierEmoji,
  freelancerRoleLabels,
} from "@/types/lobby";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

// Mock room data
const mockRoom: LobbyRoom = {
  id: "1",
  name: "電商平台全端開發",
  description: "尋找隊友一起挑戰大型電商專案，需要有電商開發經驗的夥伴。",
  target_project_id: "proj-1",
  owner_id: "user-1",
  status: "recruiting",
  visibility: "public",
  min_rank_tier: "gold",
  min_on_time_rate: 90,
  min_first_pass_rate: 85,
  created_at: "2026-01-25T10:00:00Z",
  updated_at: new Date().toISOString(),
  owner_profile: { display_name: "Alice", avatar_url: null },
  owner_freelancer_profile: {
    rank_tier: "diamond",
    on_time_rate: 98,
    completed_projects: 45,
  },
  target_project: {
    id: "proj-1",
    title: "電商後台管理系統",
    budget_min: 150000,
    budget_max: 200000,
    duration_weeks: 8,
    client_name: "TechCorp",
  },
  roles: [
    {
      id: "r1",
      room_id: "1",
      role: "frontend" as FreelancerRole,
      headcount: 1,
      min_rank_tier: "gold" as RankTier,
      min_on_time_rate: 90,
      profit_share_percentage: 25,
    },
    {
      id: "r2",
      room_id: "1",
      role: "backend" as FreelancerRole,
      headcount: 1,
      min_rank_tier: "gold" as RankTier,
      min_on_time_rate: 90,
      profit_share_percentage: 30,
    },
    {
      id: "r3",
      room_id: "1",
      role: "ui_ux" as FreelancerRole,
      headcount: 1,
      min_rank_tier: "silver" as RankTier,
      min_on_time_rate: 85,
      profit_share_percentage: 20,
    },
    {
      id: "r4",
      room_id: "1",
      role: "qa" as FreelancerRole,
      headcount: 1,
      min_rank_tier: "bronze" as RankTier,
      min_on_time_rate: 80,
      profit_share_percentage: 15,
    },
    {
      id: "r5",
      room_id: "1",
      role: "pm" as FreelancerRole,
      headcount: 1,
      min_rank_tier: "silver" as RankTier,
      min_on_time_rate: 85,
      profit_share_percentage: 10,
    },
  ],
  members: [
    {
      id: "m1",
      room_id: "1",
      user_id: "user-1",
      role: "frontend" as FreelancerRole,
      is_ready: true,
      joined_at: new Date().toISOString(),
      profile: { display_name: "Alice", avatar_url: null },
      freelancer_profile: { rank_tier: "diamond" as RankTier, on_time_rate: 98 },
    },
    {
      id: "m2",
      room_id: "1",
      user_id: "user-2",
      role: "backend" as FreelancerRole,
      is_ready: true,
      joined_at: new Date().toISOString(),
      profile: { display_name: "Bob", avatar_url: null },
      freelancer_profile: { rank_tier: "platinum" as RankTier, on_time_rate: 96 },
    },
    {
      id: "m3",
      room_id: "1",
      user_id: "user-3",
      role: "ui_ux" as FreelancerRole,
      is_ready: false,
      joined_at: new Date().toISOString(),
      profile: { display_name: "Carol", avatar_url: null },
      freelancer_profile: { rank_tier: "gold" as RankTier, on_time_rate: 94 },
    },
  ],
};

// Mock messages
const mockMessages = [
  {
    id: "msg1",
    sender_id: "user-1",
    sender_name: "Alice",
    content: "歡迎大家加入！請先看一下專案需求。",
    created_at: "2026-01-25T10:00:00Z",
  },
  {
    id: "msg2",
    sender_id: "user-2",
    sender_name: "Bob",
    content: "收到！後端架構我已經有初步想法了。",
    created_at: "2026-01-25T10:05:00Z",
  },
  {
    id: "msg3",
    sender_id: "user-3",
    sender_name: "Carol",
    content: "UI 部分我可以參考一些電商的設計風格。",
    created_at: "2026-01-25T10:10:00Z",
  },
];

export default function LobbyDetail() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const [room] = useState<LobbyRoom>(mockRoom);
  const [messages, setMessages] = useState(mockMessages);
  const [newMessage, setNewMessage] = useState("");
  const [applyModalOpen, setApplyModalOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState<FreelancerRole | null>(null);

  // Determine back link based on referrer
  const fromParam = searchParams.get("from") || location.state?.from;
  const backLink = fromParam === "teams" ? "/teams" : fromParam === "client-teams" ? "/teams" : "/lobby/browse";
  const backLabel = fromParam === "teams" ? "返回我的隊伍" : fromParam === "client-teams" ? "返回組隊狀況" : "返回組隊大廳";

  // Mock current user (in real app, get from auth)
  const currentUserId = "user-1";
  const isOwner = room.owner_id === currentUserId;
  const isMember = room.members?.some((m) => m.user_id === currentUserId);

  useEffect(() => {
    document.title = `${room.name} - 組隊大廳 - TrustCase`;

    // Check if apply param is set
    if (searchParams.get("apply") === "true") {
      // Find first vacancy
      const vacancy = room.roles?.find((r) => {
        const filledCount =
          room.members?.filter((m) => m.role === r.role).length || 0;
        return filledCount < r.headcount;
      });
      if (vacancy) {
        setSelectedRole(vacancy.role);
        setApplyModalOpen(true);
      }
    }
  }, [searchParams, room]);

  const handleApplyClick = (role: FreelancerRole) => {
    setSelectedRole(role);
    setApplyModalOpen(true);
  };

  const handleSendMessage = () => {
    if (!newMessage.trim()) return;
    setMessages([
      ...messages,
      {
        id: `msg-${Date.now()}`,
        sender_id: currentUserId,
        sender_name: "You",
        content: newMessage,
        created_at: new Date().toISOString(),
      },
    ]);
    setNewMessage("");
  };

  const totalSlots = room.roles?.reduce((sum, r) => sum + r.headcount, 0) || 0;
  const filledSlots = room.members?.length || 0;

  // Find vacancies
  const vacancies = room.roles?.filter((r) => {
    const filledCount =
      room.members?.filter((m) => m.role === r.role).length || 0;
    return filledCount < r.headcount;
  });

  return (
    <LobbyRoomLayout backLink={backLink} backLabel={backLabel}>
      {/* Room Header */}
      <div className="bg-white border border-gray-200 rounded-lg p-6 mb-6">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <Target className="w-6 h-6 text-primary" />
              <h1 className="text-2xl font-bold text-gray-900">{room.name}</h1>
              <RoomStatusBadge status={room.status} />
            </div>
            <p className="text-gray-600">
              由 @{room.owner_profile?.display_name} 建立 ·{" "}
              {format(new Date(room.created_at), "yyyy-MM-dd", {
                locale: zhTW,
              })}
            </p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left Column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Project & Owner Info */}
          <div className="grid gap-6 md:grid-cols-2">
            {/* Target Project */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">目標案件資訊</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <p className="font-medium text-gray-900">
                    {room.target_project?.title}
                  </p>
                  <p className="text-sm text-gray-500">
                    案主：{room.target_project?.client_name || "匿名"}
                  </p>
                </div>
                <div className="text-sm text-gray-600">
                  <p>
                    預算：NT${" "}
                    {(room.target_project?.budget_min || 0).toLocaleString()}{" "}
                    ~{" "}
                    {(room.target_project?.budget_max || 0).toLocaleString()}
                  </p>
                  <p>工期：{room.target_project?.duration_weeks} 週</p>
                </div>
                <Button variant="outline" size="sm" className="w-full" asChild>
                  <Link to={`/projects/${room.target_project_id}`}>
                    查看案件詳情
                    <ExternalLink className="w-4 h-4 ml-2" />
                  </Link>
                </Button>
              </CardContent>
            </Card>

            {/* Owner Info */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">房主資訊</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-3">
                  <Avatar className="h-12 w-12">
                    <AvatarImage
                      src={room.owner_profile?.avatar_url || undefined}
                    />
                    <AvatarFallback>
                      {room.owner_profile?.display_name?.[0] || "?"}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium text-gray-900">
                      {room.owner_profile?.display_name}
                    </p>
                    <p className="text-sm text-gray-500">
                      {rankTierEmoji[room.owner_freelancer_profile?.rank_tier || "iron"]}{" "}
                      {rankTierLabels[room.owner_freelancer_profile?.rank_tier || "iron"]} ·
                      準時率 {room.owner_freelancer_profile?.on_time_rate}%
                    </p>
                  </div>
                </div>
                <p className="text-sm text-gray-600">
                  完成 {room.owner_freelancer_profile?.completed_projects} 案
                </p>
                <Button variant="outline" size="sm" className="w-full">
                  查看資料
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Members Table */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">
                成員配置 ({filledSlots}/{totalSlots})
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
                    const isFilled = !!member;

                    return (
                      <TableRow key={roleSlot.id}>
                        <TableCell>
                          <RoleSlot
                            role={roleSlot.role}
                            filled={isFilled}
                            member={member}
                            size="sm"
                          />
                        </TableCell>
                        <TableCell>
                          {isFilled ? (
                            <span className="font-medium">
                              @{member.profile?.display_name}
                            </span>
                          ) : (
                            <span className="text-gray-400">[缺口]</span>
                          )}
                        </TableCell>
                        <TableCell>
                          {isFilled ? (
                            <span>
                              {rankTierEmoji[member.freelancer_profile?.rank_tier || "iron"]}{" "}
                              {rankTierLabels[member.freelancer_profile?.rank_tier || "iron"]}
                            </span>
                          ) : (
                            <span className="text-gray-500">
                              要求 {rankTierEmoji[roleSlot.min_rank_tier]}+
                            </span>
                          )}
                        </TableCell>
                        <TableCell>
                          {isFilled ? (
                            <span>
                              {member.freelancer_profile?.on_time_rate}%
                            </span>
                          ) : (
                            <span className="text-gray-500">
                              ≥{roleSlot.min_on_time_rate}%
                            </span>
                          )}
                        </TableCell>
                        <TableCell>
                          {roleSlot.profit_share_percentage}%
                        </TableCell>
                        <TableCell>
                          {isFilled ? (
                            member.user_id === room.owner_id ? (
                              <Badge variant="outline">房主</Badge>
                            ) : isOwner ? (
                              <Button variant="ghost" size="sm">
                                <UserMinus className="w-4 h-4" />
                              </Button>
                            ) : null
                          ) : (
                            <Button
                              size="sm"
                              onClick={() => handleApplyClick(roleSlot.role)}
                            >
                              申請
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Requirements */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">門檻設定</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-gray-600">
                <li className="flex items-center gap-2">
                  <Shield className="w-4 h-4 text-gray-400" />
                  最低牌位：{rankTierEmoji[room.min_rank_tier]}{" "}
                  {rankTierLabels[room.min_rank_tier]} 以上
                </li>
                <li className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-gray-400" />
                  最低準時率：{room.min_on_time_rate}%
                </li>
                <li className="flex items-center gap-2">
                  <Target className="w-4 h-4 text-gray-400" />
                  最低一次驗收率：{room.min_first_pass_rate}%
                </li>
              </ul>
            </CardContent>
          </Card>

          {/* Chat (for members) */}
          {isMember && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <MessageCircle className="w-5 h-5" />
                  房間討論區
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-60 border rounded-lg p-3 mb-3">
                  <div className="space-y-3">
                    {messages.map((msg) => (
                      <div
                        key={msg.id}
                        className={`flex gap-2 ${
                          msg.sender_id === currentUserId
                            ? "flex-row-reverse"
                            : ""
                        }`}
                      >
                        <Avatar className="h-8 w-8">
                          <AvatarFallback>{msg.sender_name[0]}</AvatarFallback>
                        </Avatar>
                        <div
                          className={`max-w-[70%] rounded-lg px-3 py-2 ${
                            msg.sender_id === currentUserId
                              ? "bg-primary text-primary-foreground"
                              : "bg-gray-100"
                          }`}
                        >
                          <p className="text-sm">{msg.content}</p>
                          <p className="text-xs opacity-60 mt-1">
                            {format(new Date(msg.created_at), "HH:mm")}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
                <div className="flex gap-2">
                  <Input
                    placeholder="輸入訊息..."
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
                  />
                  <Button onClick={handleSendMessage}>
                    <Send className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Right Column (Sidebar) */}
        <div className="space-y-6">
          {/* Ready Check Panel (for members) */}
          {isMember && room.status === "recruiting" && (
            <ReadyCheckPanel
              members={room.members || []}
              ownerId={room.owner_id}
              currentUserId={currentUserId}
              isOwner={isOwner}
              onToggleReady={() => console.log("Toggle ready")}
              onResetReadyCheck={() => console.log("Reset ready check")}
              onSubmitBid={() => console.log("Submit bid")}
            />
          )}

          {/* Description */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">房間說明</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600">{room.description}</p>
            </CardContent>
          </Card>

          {/* Quick Stats */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">統計資訊</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500 flex items-center gap-2">
                  <Users className="w-4 h-4" />
                  成員數
                </span>
                <span className="font-medium">
                  {filledSlots}/{totalSlots}
                </span>
              </div>
              <Separator />
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500 flex items-center gap-2">
                  <DollarSign className="w-4 h-4" />
                  預估預算
                </span>
                <span className="font-medium">
                  NT$ {(room.target_project?.budget_max || 0).toLocaleString()}
                </span>
              </div>
              <Separator />
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500 flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  預估工期
                </span>
                <span className="font-medium">
                  {room.target_project?.duration_weeks} 週
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Vacancies */}
          {vacancies && vacancies.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">目前缺口</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {vacancies.map((v) => (
                  <div
                    key={v.id}
                    className="flex items-center justify-between"
                  >
                    <div>
                      <p className="font-medium text-sm">
                        {freelancerRoleLabels[v.role]}
                      </p>
                      <p className="text-xs text-gray-500">
                        分潤 {v.profit_share_percentage}%
                      </p>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleApplyClick(v.role)}
                    >
                      申請
                    </Button>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Apply Modal */}
      {selectedRole && (
        <ApplyModal
          open={applyModalOpen}
          onOpenChange={setApplyModalOpen}
          targetRole={selectedRole}
          roleRequirements={{
            min_rank_tier:
              room.roles?.find((r) => r.role === selectedRole)?.min_rank_tier ||
              "iron",
            min_on_time_rate:
              room.roles?.find((r) => r.role === selectedRole)
                ?.min_on_time_rate || 0,
          }}
          userQualifications={{
            rank_tier: "gold",
            on_time_rate: 95,
          }}
          onSubmit={(data) => {
            console.log("Application submitted:", data);
            setApplyModalOpen(false);
          }}
        />
      )}
    </LobbyRoomLayout>
  );
}
