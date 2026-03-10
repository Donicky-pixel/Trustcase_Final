import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Plus,
  Trash2,
  Search,
} from "lucide-react";
import { LobbyRoomLayout } from "@/components/lobby/LobbyRoomLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  FreelancerRole,
  RankTier,
  freelancerRoleLabels,
  rankTierLabels,
} from "@/types/lobby";

interface RoleSlotConfig {
  id: string;
  role: FreelancerRole;
  headcount: number;
  min_rank_tier: RankTier;
  min_on_time_rate: number;
  profit_share_percentage: number;
}

// Mock favorite projects
const mockFavoriteProjects = [
  {
    id: "proj-1",
    title: "電商後台管理系統",
    budget_min: 150000,
    budget_max: 200000,
  },
  {
    id: "proj-2",
    title: "行動 APP 開發",
    budget_min: 200000,
    budget_max: 300000,
  },
  {
    id: "proj-3",
    title: "企業官網重建",
    budget_min: 80000,
    budget_max: 120000,
  },
];

const roleOptions: FreelancerRole[] = [
  "frontend",
  "backend",
  "fullstack",
  "ui_ux",
  "pm",
  "qa",
  "devops",
];

const rankOptions: RankTier[] = [
  "iron",
  "bronze",
  "silver",
  "gold",
  "platinum",
  "diamond",
];

const onTimeRateOptions = [0, 70, 80, 85, 90, 95];

export default function LobbyCreate() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Step 1: Target project
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);

  // Step 2: Role slots
  const [roleSlots, setRoleSlots] = useState<RoleSlotConfig[]>([
    {
      id: "1",
      role: "frontend",
      headcount: 1,
      min_rank_tier: "gold",
      min_on_time_rate: 90,
      profit_share_percentage: 30,
    },
    {
      id: "2",
      role: "backend",
      headcount: 1,
      min_rank_tier: "gold",
      min_on_time_rate: 90,
      profit_share_percentage: 35,
    },
    {
      id: "3",
      role: "ui_ux",
      headcount: 1,
      min_rank_tier: "silver",
      min_on_time_rate: 85,
      profit_share_percentage: 20,
    },
    {
      id: "4",
      role: "qa",
      headcount: 1,
      min_rank_tier: "bronze",
      min_on_time_rate: 80,
      profit_share_percentage: 15,
    },
  ]);
  const [myRole, setMyRole] = useState<FreelancerRole>("frontend");

  // Step 3: Room settings
  const [roomName, setRoomName] = useState("");
  const [roomDescription, setRoomDescription] = useState("");
  const [visibility, setVisibility] = useState<"public" | "invite_only">(
    "public"
  );

  useEffect(() => {
    document.title = "建立組隊房間 - TrustCase";
  }, []);

  const totalProfitShare = roleSlots.reduce(
    (sum, slot) => sum + slot.profit_share_percentage,
    0
  );

  const handleAddRole = () => {
    const usedRoles = new Set(roleSlots.map((s) => s.role));
    const availableRole = roleOptions.find((r) => !usedRoles.has(r));
    if (availableRole) {
      setRoleSlots([
        ...roleSlots,
        {
          id: String(Date.now()),
          role: availableRole,
          headcount: 1,
          min_rank_tier: "bronze",
          min_on_time_rate: 80,
          profit_share_percentage: 0,
        },
      ]);
    }
  };

  const handleRemoveRole = (id: string) => {
    setRoleSlots(roleSlots.filter((s) => s.id !== id));
  };

  const handleRoleChange = (
    id: string,
    field: keyof RoleSlotConfig,
    value: unknown
  ) => {
    setRoleSlots(
      roleSlots.map((slot) =>
        slot.id === id ? { ...slot, [field]: value } : slot
      )
    );
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setIsSubmitting(false);
    navigate("/lobby/browse");
  };

  const canProceedStep1 = selectedProjectId !== null;
  const canProceedStep2 =
    roleSlots.length > 0 && totalProfitShare === 100 && myRole;
  const canSubmit = roomName.trim().length > 0;

  return (
    <LobbyRoomLayout backLink="/lobby/browse" backLabel="返回組隊大廳">

      {/* Page Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">建立組隊房間</h1>
        <p className="text-gray-600">
          設定隊伍配置，招募隊友一起挑戰專案
        </p>
      </div>

        {/* Progress Steps */}
        <div className="bg-background border-b border-gray-200">
          <div className="container-tight py-4">
            <div className="flex items-center justify-center gap-8">
              {[1, 2, 3].map((s) => (
                <div key={s} className="flex items-center gap-2">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                      step >= s
                        ? "bg-primary text-white"
                        : "bg-gray-200 text-gray-500"
                    }`}
                  >
                    {step > s ? <Check className="w-4 h-4" /> : s}
                  </div>
                  <span
                    className={`text-sm ${
                      step >= s ? "text-gray-900" : "text-gray-500"
                    }`}
                  >
                    {s === 1
                      ? "選擇案件"
                      : s === 2
                      ? "設定角色"
                      : "房間設定"}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Form Content */}
        <div className="container-tight py-8">
          <Card className="max-w-3xl mx-auto">
            <CardContent className="p-6">
              {/* Step 1: Select Target Project */}
              {step === 1 && (
                <div className="space-y-6">
                  <CardHeader className="p-0">
                    <CardTitle>Step 1: 選擇目標案件</CardTitle>
                  </CardHeader>

                  {/* Search */}
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                      placeholder="搜尋案件..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-9"
                    />
                  </div>

                  {/* Favorite Projects */}
                  <div>
                    <Label className="text-sm text-gray-500 mb-3 block">
                      或從收藏的案件中選擇：
                    </Label>
                    <RadioGroup
                      value={selectedProjectId || ""}
                      onValueChange={setSelectedProjectId}
                    >
                      <div className="space-y-3">
                        {mockFavoriteProjects.map((project) => (
                          <div
                            key={project.id}
                            className={`flex items-center gap-3 p-4 border rounded-lg cursor-pointer transition-colors ${
                              selectedProjectId === project.id
                                ? "border-primary bg-primary/5"
                                : "border-gray-200 hover:border-gray-300"
                            }`}
                            onClick={() => setSelectedProjectId(project.id)}
                          >
                            <RadioGroupItem value={project.id} />
                            <div className="flex-1">
                              <p className="font-medium text-gray-900">
                                {project.title}
                              </p>
                              <p className="text-sm text-gray-500">
                                NT$ {project.budget_min.toLocaleString()} ~{" "}
                                {project.budget_max.toLocaleString()}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </RadioGroup>
                  </div>
                </div>
              )}

              {/* Step 2: Configure Roles */}
              {step === 2 && (
                <div className="space-y-6">
                  <CardHeader className="p-0">
                    <CardTitle>Step 2: 設定角色槽位</CardTitle>
                  </CardHeader>

                  {/* Role slots table */}
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b">
                          <th className="text-left py-2 px-2">角色</th>
                          <th className="text-left py-2 px-2">人數</th>
                          <th className="text-left py-2 px-2">最低牌位</th>
                          <th className="text-left py-2 px-2">最低準時率</th>
                          <th className="text-left py-2 px-2">分潤比例</th>
                          <th className="py-2 px-2"></th>
                        </tr>
                      </thead>
                      <tbody>
                        {roleSlots.map((slot) => (
                          <tr key={slot.id} className="border-b">
                            <td className="py-2 px-2">
                              <Select
                                value={slot.role}
                                onValueChange={(v) =>
                                  handleRoleChange(slot.id, "role", v)
                                }
                              >
                                <SelectTrigger className="w-28">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  {roleOptions.map((r) => (
                                    <SelectItem key={r} value={r}>
                                      {freelancerRoleLabels[r]}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </td>
                            <td className="py-2 px-2">
                              <Input
                                type="number"
                                min={1}
                                max={5}
                                value={slot.headcount}
                                onChange={(e) =>
                                  handleRoleChange(
                                    slot.id,
                                    "headcount",
                                    parseInt(e.target.value) || 1
                                  )
                                }
                                className="w-16"
                              />
                            </td>
                            <td className="py-2 px-2">
                              <Select
                                value={slot.min_rank_tier}
                                onValueChange={(v) =>
                                  handleRoleChange(slot.id, "min_rank_tier", v)
                                }
                              >
                                <SelectTrigger className="w-24">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  {rankOptions.map((r) => (
                                    <SelectItem key={r} value={r}>
                                      {rankTierLabels[r]}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </td>
                            <td className="py-2 px-2">
                              <Select
                                value={String(slot.min_on_time_rate)}
                                onValueChange={(v) =>
                                  handleRoleChange(
                                    slot.id,
                                    "min_on_time_rate",
                                    parseInt(v)
                                  )
                                }
                              >
                                <SelectTrigger className="w-20">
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
                            </td>
                            <td className="py-2 px-2">
                              <div className="flex items-center gap-1">
                                <Input
                                  type="number"
                                  min={0}
                                  max={100}
                                  value={slot.profit_share_percentage}
                                  onChange={(e) =>
                                    handleRoleChange(
                                      slot.id,
                                      "profit_share_percentage",
                                      parseInt(e.target.value) || 0
                                    )
                                  }
                                  className="w-16"
                                />
                                <span>%</span>
                              </div>
                            </td>
                            <td className="py-2 px-2">
                              {roleSlots.length > 1 && (
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => handleRemoveRole(slot.id)}
                                >
                                  <Trash2 className="w-4 h-4 text-gray-400" />
                                </Button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Add role & total */}
                  <div className="flex items-center justify-between">
                    <Button variant="outline" size="sm" onClick={handleAddRole}>
                      <Plus className="w-4 h-4 mr-2" />
                      新增角色
                    </Button>
                    <div
                      className={`text-sm font-medium ${
                        totalProfitShare === 100
                          ? "text-green-600"
                          : "text-red-600"
                      }`}
                    >
                      分潤總計：{totalProfitShare}%
                      {totalProfitShare !== 100 && " (必須等於 100%)"}
                    </div>
                  </div>

                  {/* My role selection */}
                  <div className="pt-4 border-t">
                    <Label className="mb-2 block">你將擔任的角色：</Label>
                    <Select
                      value={myRole}
                      onValueChange={(v) => setMyRole(v as FreelancerRole)}
                    >
                      <SelectTrigger className="w-48">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {roleSlots.map((slot) => (
                          <SelectItem key={slot.id} value={slot.role}>
                            {freelancerRoleLabels[slot.role]}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              )}

              {/* Step 3: Room Settings */}
              {step === 3 && (
                <div className="space-y-6">
                  <CardHeader className="p-0">
                    <CardTitle>Step 3: 房間設定</CardTitle>
                  </CardHeader>

                  {/* Room name */}
                  <div className="space-y-2">
                    <Label htmlFor="room-name">房間名稱</Label>
                    <Input
                      id="room-name"
                      placeholder="例如：電商平台全端開發"
                      value={roomName}
                      onChange={(e) => setRoomName(e.target.value)}
                    />
                  </div>

                  {/* Description */}
                  <div className="space-y-2">
                    <Label htmlFor="room-description">房間說明（選填）</Label>
                    <Textarea
                      id="room-description"
                      placeholder="詳細說明你對這個專案的規劃..."
                      value={roomDescription}
                      onChange={(e) => setRoomDescription(e.target.value)}
                      rows={4}
                    />
                  </div>

                  {/* Visibility */}
                  <div className="space-y-2">
                    <Label>可見度</Label>
                    <RadioGroup
                      value={visibility}
                      onValueChange={(v) =>
                        setVisibility(v as "public" | "invite_only")
                      }
                    >
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="public" id="public" />
                        <Label htmlFor="public" className="font-normal">
                          公開（所有人可見）
                        </Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="invite_only" id="invite_only" />
                        <Label htmlFor="invite_only" className="font-normal">
                          僅限邀請
                        </Label>
                      </div>
                    </RadioGroup>
                  </div>
                </div>
              )}

              {/* Navigation */}
              <div className="flex justify-between pt-6 border-t mt-6">
                <Button
                  variant="outline"
                  onClick={() => setStep(step - 1)}
                  disabled={step === 1}
                >
                  <ChevronLeft className="w-4 h-4 mr-2" />
                  上一步
                </Button>

                {step < 3 ? (
                  <Button
                    onClick={() => setStep(step + 1)}
                    disabled={
                      (step === 1 && !canProceedStep1) ||
                      (step === 2 && !canProceedStep2)
                    }
                  >
                    下一步
                    <ChevronRight className="w-4 h-4 ml-2" />
                  </Button>
                ) : (
                  <Button
                    onClick={handleSubmit}
                    disabled={!canSubmit || isSubmitting}
                  >
                    {isSubmitting ? "建立中..." : "建立房間"}
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </LobbyRoomLayout>
  );
}
