import { SKILL_OPTIONS } from "@/constants/skills";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ProjectsLayout } from "@/components/projects/ProjectsLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ArrowLeft,
  ArrowRight,
  Save,
  Sparkles,
  User,
  Users,
  Plus,
  Trash2,
  CheckCircle,
  AlertTriangle,
  Info,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type {
  ProjectCategory,
  ProjectType,
  ProjectDifficulty,
  FreelancerRole,
  RankTier,
  CreateProjectFormData,
} from "@/types/projects";
import {
  projectCategoryLabels,
  projectTypeLabels,
  difficultyLabels,
  freelancerRoleLabels,
} from "@/types/projects";
import { useToast } from "@/hooks/use-toast";

const STEPS = [
  { id: 1, title: "基本資料", description: "標題、描述、預算" },
  { id: 2, title: "交付標準", description: "驗收標準設定" },
  { id: 3, title: "類型設定", description: "Solo 或 Team" },
  { id: 4, title: "里程碑", description: "規劃階段進度" },
  { id: 5, title: "託管設定", description: "確認付款方式" },
  { id: 6, title: "發布", description: "確認並發布" },
];

// const SKILL_OPTIONS = [
//   "React", "Vue", "Angular", "Node.js", "Python", "TypeScript",
//   "PostgreSQL", "MongoDB", "AWS", "Docker", "Kubernetes",
//   "Figma", "Adobe XD", "Tailwind CSS", "Next.js", "Express",
// ];

const RANK_OPTIONS: RankTier[] = ["iron", "bronze", "silver", "gold", "platinum", "diamond", "master", "grandmaster"];

const RANK_LABELS: Record<RankTier, string> = {
  iron: "黑鐵",
  bronze: "青銅",
  silver: "白銀",
  gold: "黃金",
  platinum: "白金",
  diamond: "鑽石",
  master: "大師",
  grandmaster: "宗師",
};

const DEFAULT_MILESTONES = [
  { title: "M1: 需求確認", description: "確認所有功能需求與技術規格", percentage: 10, amount: 0, estimated_days: 5, order_index: 0, deadline_at: null },
  { title: "M2: UI/UX 設計", description: "完成所有頁面的 UI 設計稿", percentage: 20, amount: 0, estimated_days: 10, order_index: 1, deadline_at: null },
  { title: "M3: 開發", description: "完成核心功能開發", percentage: 50, amount: 0, estimated_days: 14, order_index: 2, deadline_at: null },
  { title: "M4: 測試與上線", description: "完成整合測試與部署上線", percentage: 20, amount: 0, estimated_days: 7, order_index: 3, deadline_at: null },
];

export default function ProjectCreate() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form state
  const [formData, setFormData] = useState<CreateProjectFormData>({
    title: "",
    category: "web_development",
    description: "",
    budget_min: null,
    budget_max: null,
    is_open_pricing: false,
    duration_weeks: 4,
    skills: [],
    difficulty: "medium",
    acceptance_criteria: [],
    project_type: "solo",
    team_roles: [],
    milestones: DEFAULT_MILESTONES,
    escrow_confirmed: false,
    has_poc: false,
    poc_description: "",
  });

  // AI generated criteria
  const [isGeneratingCriteria, setIsGeneratingCriteria] = useState(false);
  // AI generated description
  const [isGeneratingDescription, setIsGeneratingDescription] = useState(false);


  useEffect(() => {
    document.title = "發布案件 - TrustCase";
  }, []);

  const updateForm = <K extends keyof CreateProjectFormData>(
    key: K,
    value: CreateProjectFormData[K]
  ) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const toggleSkill = (skill: string) => {
    const current = formData.skills;
    const newSkills = current.includes(skill)
      ? current.filter((s) => s !== skill)
      : [...current, skill];
    updateForm("skills", newSkills);
  };

  const generateCriteria = async () => {
    if (!formData.description) {
      toast({ title: "請先填寫案件描述", variant: "destructive" });
      return;
    }
    setIsGeneratingCriteria(true);
    // Simulate AI generation
    await new Promise((r) => setTimeout(r, 1500));
    updateForm("acceptance_criteria", [
      "使用者可透過後台新增、編輯、刪除商品",
      "使用者可查看訂單列表，並更新訂單狀態",
      "系統支援商品庫存管理，庫存不足時自動提醒",
      "支援匯出訂單報表為 CSV 格式",
      "RWD 適配，支援桌機與平板瀏覽",
    ]);
    setIsGeneratingCriteria(false);
    toast({ title: "驗收標準已生成！" });
  };
  const generateDescription = async () => {
  setIsGeneratingDescription(true);

  await new Promise((r) => setTimeout(r, 1200));

  const aiDraft = `【專案目標】
希望開發一套電商後台管理系統，協助管理商品、訂單與庫存。

【主要功能】
1. 商品管理（新增 / 編輯 / 刪除）
2. 訂單管理（狀態更新）
3. 庫存管理（低庫存提醒）
4. 訂單報表匯出（CSV）

【技術需求】
React / Next.js、Node.js 或 Python、PostgreSQL

【交付內容】
可執行原始碼 + README`;

  updateForm("description", aiDraft);

  setIsGeneratingDescription(false);
  toast({ title: "AI 已產生案件描述草稿" });
};

  const addCriteria = () => {
    updateForm("acceptance_criteria", [...formData.acceptance_criteria, ""]);
  };

  const updateCriteria = (index: number, value: string) => {
    const newCriteria = [...formData.acceptance_criteria];
    newCriteria[index] = value;
    updateForm("acceptance_criteria", newCriteria);
  };

  const removeCriteria = (index: number) => {
    updateForm(
      "acceptance_criteria",
      formData.acceptance_criteria.filter((_, i) => i !== index)
    );
  };

  const addTeamRole = () => {
    updateForm("team_roles", [
      ...formData.team_roles,
      { role: "frontend", headcount: 1, min_rank_tier: "silver", min_on_time_rate: 0.85 },
    ]);
  };

  const updateTeamRole = (index: number, field: string, value: unknown) => {
    const newRoles = [...formData.team_roles];
    (newRoles[index] as Record<string, unknown>)[field] = value;
    updateForm("team_roles", newRoles);
  };

  const removeTeamRole = (index: number) => {
    updateForm(
      "team_roles",
      formData.team_roles.filter((_, i) => i !== index)
    );
  };

  const updateMilestone = (index: number, field: string, value: unknown) => {
    const newMilestones = [...formData.milestones];
    (newMilestones[index] as Record<string, unknown>)[field] = value;
    updateForm("milestones", newMilestones);
  };

  const calculateMilestoneAmounts = () => {
    const totalBudget = formData.budget_min || 0;
    const newMilestones = formData.milestones.map((m) => ({
      ...m,
      amount: Math.round((totalBudget * m.percentage) / 100),
    }));
    updateForm("milestones", newMilestones);
  };

  const validateStep = () => {
    switch (currentStep) {
      case 1:
        if (!formData.title) {
          toast({ title: "請填寫案件標題", variant: "destructive" });
          return false;
        }
        if (!formData.description || formData.description.length < 50) {
          toast({ title: "案件描述至少需要 50 字", variant: "destructive" });
          return false;
        }
        if (!formData.is_open_pricing && (!formData.budget_min || !formData.budget_max)) {
          toast({ title: "請填寫預算範圍", variant: "destructive" });
          return false;
        }
        if (formData.skills.length === 0) {
          toast({ title: "請至少選擇一項技能", variant: "destructive" });
          return false;
        }
        return true;
      case 2:
        if (formData.acceptance_criteria.length === 0) {
          toast({ title: "請至少填寫一項驗收標準", variant: "destructive" });
          return false;
        }
        return true;
      case 3:
        if (formData.project_type === "team" && formData.team_roles.length === 0) {
          toast({ title: "Team 專案需要至少一個角色", variant: "destructive" });
          return false;
        }
        return true;
      case 4:
        const totalPercentage = formData.milestones.reduce((sum, m) => sum + m.percentage, 0);
        if (totalPercentage !== 100) {
          toast({ title: "里程碑比例總和需為 100%", variant: "destructive" });
          return false;
        }
        return true;
      case 5:
        if (!formData.escrow_confirmed) {
          toast({ title: "請確認託管付款方式", variant: "destructive" });
          return false;
        }
        return true;
      default:
        return true;
    }
  };

  const nextStep = () => {
    if (validateStep()) {
      if (currentStep === 4) {
        calculateMilestoneAmounts();
      }
      setCurrentStep((prev) => Math.min(prev + 1, STEPS.length));
    }
  };

  const prevStep = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  };

  const saveDraft = () => {
    toast({ title: "草稿已儲存！" });
  };

  const handlePublish = async () => {
    if (!validateStep()) return;

    setIsSubmitting(true);
    // Simulate API call
    await new Promise((r) => setTimeout(r, 1500));
    setIsSubmitting(false);
    toast({ title: "案件發布成功！" });
    navigate("/projects/mine");
  };

  return (
    <ProjectsLayout>
      {/* Progress Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-bold text-gray-900">發布案件</h1>
          <span className="text-sm text-gray-500">
            步驟 {currentStep} / {STEPS.length}
          </span>
        </div>
        <Progress value={(currentStep / STEPS.length) * 100} className="h-2" />
        <div className="flex justify-between mt-2">
          {STEPS.map((step) => (
            <div
              key={step.id}
              className={cn(
                "text-xs text-center flex-1",
                currentStep >= step.id ? "text-primary-600" : "text-gray-400"
              )}
            >
              <span className="hidden sm:block">{step.title}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Step Content */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>
            Step {currentStep}: {STEPS[currentStep - 1].title}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {/* Step 1: Basic Info */}
          {currentStep === 1 && (
            <div className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="title">案件標題 *</Label>
                <Input
                  id="title"
                  placeholder="例如：電商後台管理系統開發"
                  value={formData.title}
                  onChange={(e) => updateForm("title", e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label>案件類型 *</Label>
                <Select
                  value={formData.category}
                  onValueChange={(v) => updateForm("category", v as ProjectCategory)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(projectCategoryLabels).map(([value, label]) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">案件描述 *</Label>

                {/* 關鍵：這一層一定要 relative */}
                <div className="relative">
                  <Textarea
                    id="description"
                    placeholder="詳細描述您的需求..."
                    value={formData.description}
                    onChange={(e) => updateForm("description", e.target.value)}
                    rows={8}
                    className="pr-28"
                  />

                  {/* ✅ AI 生成按鈕 */}
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    onClick={generateDescription}
                    disabled={isGeneratingDescription}
                    className="absolute bottom-3 right-3 z-10"
                  >
                    <Sparkles className="w-4 h-4 mr-2" />
                    AI 生成
                  </Button>
                </div>

                <p className="text-xs text-gray-500">
                  至少 50 字 ({formData.description.length}/50)
                </p>
              </div>


              <div className="space-y-2">
                <Label>預算範圍 *</Label>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2 flex-1">
                    <span className="text-gray-500">NT$</span>
                    <Input
                      type="number"
                      placeholder="30,000"
                      value={formData.budget_min || ""}
                      onChange={(e) => updateForm("budget_min", Number(e.target.value) || null)}
                      disabled={formData.is_open_pricing}
                    />
                    <span className="text-gray-500">~</span>
                    <Input
                      type="number"
                      placeholder="50,000"
                      value={formData.budget_max || ""}
                      onChange={(e) => updateForm("budget_max", Number(e.target.value) || null)}
                      disabled={formData.is_open_pricing}
                    />
                  </div>
                </div>
                <div className="flex items-center gap-2 mt-2">
                  <Checkbox
                    id="openPricing"
                    checked={formData.is_open_pricing}
                    onCheckedChange={(checked) => updateForm("is_open_pricing", !!checked)}
                  />
                  <Label htmlFor="openPricing" className="text-sm font-normal">
                    開放報價
                  </Label>
                </div>
              </div>

              <div className="space-y-2">
                <Label>預估時程 *</Label>
                <Select
                  value={String(formData.duration_weeks)}
                  onValueChange={(v) => updateForm("duration_weeks", Number(v))}
                >
                  <SelectTrigger className="w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {[1, 2, 3, 4, 5, 6, 8, 10, 12].map((w) => (
                      <SelectItem key={w} value={String(w)}>
                        {w} 週
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>所需技能 *</Label>
                <div className="flex flex-wrap gap-2">
                  {SKILL_OPTIONS.map((skill) => (
                    <Badge
                      key={skill}
                      variant={formData.skills.includes(skill) ? "default" : "outline"}
                      className="cursor-pointer"
                      onClick={() => toggleSkill(skill)}
                    >
                      {skill}
                    </Badge>
                  ))}
                </div>
              </div>

              {/* <div className="space-y-2">
                <Label>專案難度</Label>
                <RadioGroup
                  value={formData.difficulty}
                  onValueChange={(v) => updateForm("difficulty", v as ProjectDifficulty)}
                  className="flex gap-4"
                >
                  {Object.entries(difficultyLabels).map(([value, label]) => (
                    <div key={value} className="flex items-center gap-2">
                      <RadioGroupItem value={value} id={`difficulty-${value}`} />
                      <Label htmlFor={`difficulty-${value}`} className="font-normal">
                        {label}
                      </Label>
                    </div>
                  ))}
                </RadioGroup>
              </div> */}
            </div>
          )}

          {/* Step 2: Acceptance Criteria */}
          {currentStep === 2 && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-primary-600" />
                  <span className="text-sm text-gray-600">AI 輔助產出驗收標準</span>
                </div>
                <Button
                  variant="outline"
                  onClick={generateCriteria}
                  disabled={isGeneratingCriteria}
                >
                  {isGeneratingCriteria ? "生成中..." : "自動生成"}
                </Button>
              </div>

              <div className="space-y-3">
                {formData.acceptance_criteria.map((criteria, index) => (
                  <div key={index} className="flex items-start gap-2">
                    <CheckCircle className="w-5 h-5 text-green-500 mt-2.5 flex-shrink-0" />
                    <Input
                      value={criteria}
                      onChange={(e) => updateCriteria(index, e.target.value)}
                      placeholder="輸入驗收標準..."
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeCriteria(index)}
                    >
                      <Trash2 className="w-4 h-4 text-gray-400" />
                    </Button>
                  </div>
                ))}
              </div>

              <Button variant="outline" onClick={addCriteria}>
                <Plus className="w-4 h-4 mr-2" />
                新增標準
              </Button>

              <div className="flex items-start gap-2 p-3 bg-primary-50 rounded-lg">
                <Info className="w-4 h-4 text-primary-600 mt-0.5" />
                <p className="text-sm text-primary-700">
                  明確的驗收標準可減少 80% 的交付爭議
                </p>
              </div>
            </div>
          )}

          {/* Step 3: Type Settings */}
          {currentStep === 3 && (
            <div className="space-y-6">
              <div className="space-y-2">
                <Label>專案類型 *</Label>
                <div className="grid grid-cols-2 gap-4">
                  <div
                    className={cn(
                      "border rounded-lg p-4 cursor-pointer transition-colors",
                      formData.project_type === "solo"
                        ? "border-primary-500 bg-primary-50"
                        : "border-gray-200 hover:border-gray-300"
                    )}
                    onClick={() => updateForm("project_type", "solo")}
                  >
                    <div className="flex items-center gap-3 mb-2">
                      <User className="w-6 h-6 text-primary-600" />
                      <span className="font-semibold">Solo</span>
                    </div>
                    <p className="text-sm text-gray-600">
                      找一位專家獨立完成專案
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      適合：簡單到中等規模的專案
                    </p>
                  </div>
                  <div
                    className={cn(
                      "border rounded-lg p-4 cursor-pointer transition-colors",
                      formData.project_type === "team"
                        ? "border-primary-500 bg-primary-50"
                        : "border-gray-200 hover:border-gray-300"
                    )}
                    onClick={() => updateForm("project_type", "team")}
                  >
                    <div className="flex items-center gap-3 mb-2">
                      <Users className="w-6 h-6 text-purple-600" />
                      <span className="font-semibold">Team</span>
                    </div>
                    <p className="text-sm text-gray-600">
                      找一個團隊多角色協作
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      適合：中等到複雜規模的專案
                    </p>
                  </div>
                </div>
              </div>

              {formData.project_type === "team" && (
                <div className="space-y-4">
                  <Label>團隊角色需求</Label>
                  {formData.team_roles.map((role, index) => (
                    <div key={index} className="grid grid-cols-4 gap-3 items-end p-3 bg-gray-50 rounded-lg">
                      <div>
                        <Label className="text-xs">角色</Label>
                        <Select
                          value={role.role}
                          onValueChange={(v) => updateTeamRole(index, "role", v)}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {Object.entries(freelancerRoleLabels).map(([value, label]) => (
                              <SelectItem key={value} value={value}>
                                {label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label className="text-xs">人數</Label>
                        <Input
                          type="number"
                          min={1}
                          value={role.headcount}
                          onChange={(e) => updateTeamRole(index, "headcount", Number(e.target.value))}
                        />
                      </div>
                      <div>
                        <Label className="text-xs">最低牌位</Label>
                        <Select
                          value={role.min_rank_tier}
                          onValueChange={(v) => updateTeamRole(index, "min_rank_tier", v)}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {RANK_OPTIONS.map((rank) => (
                              <SelectItem key={rank} value={rank}>
                                {RANK_LABELS[rank]}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeTeamRole(index)}
                      >
                        <Trash2 className="w-4 h-4 text-gray-400" />
                      </Button>
                    </div>
                  ))}
                  <Button variant="outline" onClick={addTeamRole}>
                    <Plus className="w-4 h-4 mr-2" />
                    新增角色
                  </Button>
                </div>
              )}
            </div>
          )}

          {/* Step 4: Milestones */}
          {currentStep === 4 && (
            <div className="space-y-6">
              <div className="space-y-4">
                {formData.milestones.map((m, index) => (
                  <div key={index} className="grid grid-cols-12 gap-3 items-end p-3 bg-gray-50 rounded-lg">
                    <div className="col-span-4">
                      <Label className="text-xs">階段名稱</Label>
                      <Input
                        value={m.title}
                        onChange={(e) => updateMilestone(index, "title", e.target.value)}
                      />
                    </div>
                    <div className="col-span-2">
                      <Label className="text-xs">比例 (%)</Label>
                      <Input
                        type="number"
                        min={0}
                        max={100}
                        value={m.percentage}
                        onChange={(e) => updateMilestone(index, "percentage", Number(e.target.value))}
                      />
                    </div>
                    <div className="col-span-2">
                      <Label className="text-xs">天數</Label>
                      <Input
                        type="number"
                        min={1}
                        value={m.estimated_days || ""}
                        onChange={(e) => updateMilestone(index, "estimated_days", Number(e.target.value))}
                      />
                    </div>
                    <div className="col-span-3">
                      <Label className="text-xs">金額 (自動計算)</Label>
                      <Input
                        value={`NT$ ${m.amount.toLocaleString()}`}
                        disabled
                        className="bg-white"
                      />
                    </div>
                    <div className="col-span-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() =>
                          updateForm(
                            "milestones",
                            formData.milestones.filter((_, i) => i !== index)
                          )
                        }
                        disabled={formData.milestones.length <= 2}
                      >
                        <Trash2 className="w-4 h-4 text-gray-400" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between">
                <Button
                  variant="outline"
                  onClick={() =>
                    updateForm("milestones", [
                      ...formData.milestones,
                      { title: "", description: "", percentage: 0, amount: 0, estimated_days: 5, order_index: formData.milestones.length, deadline_at: null },
                    ])
                  }
                >
                  <Plus className="w-4 h-4 mr-2" />
                  新增里程碑
                </Button>
                <div className="text-sm">
                  總計：
                  <span
                    className={cn(
                      "font-semibold ml-1",
                      formData.milestones.reduce((sum, m) => sum + m.percentage, 0) === 100
                        ? "text-green-600"
                        : "text-red-600"
                    )}
                  >
                    {formData.milestones.reduce((sum, m) => sum + m.percentage, 0)}%
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Step 5: Escrow */}
          {currentStep === 5 && (
            <div className="space-y-6">
              <div className="p-4 bg-gray-50 rounded-lg">
                <h3 className="font-semibold text-gray-900 mb-3">託管付款說明</h3>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500 mt-0.5" />
                    案件開始時，您需要將全額款項存入託管帳戶
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500 mt-0.5" />
                    每個里程碑驗收通過後，系統自動釋放對應款項
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500 mt-0.5" />
                    平台收取 5% 服務費（從接案者收入中扣除）
                  </li>
                </ul>
              </div>

              <div className="flex items-start gap-3">
                <Checkbox
                  id="escrowConfirm"
                  checked={formData.escrow_confirmed}
                  onCheckedChange={(checked) => updateForm("escrow_confirmed", !!checked)}
                />
                <Label htmlFor="escrowConfirm" className="font-normal">
                  我已了解並同意託管付款機制
                </Label>
              </div>

              <div className="p-4 bg-amber-50 rounded-lg flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600 mt-0.5" />
                <p className="text-sm text-amber-700">
                  請確保您有足夠的餘額支付案件總金額。案件開始後，款項將被凍結直到各階段驗收完成。
                </p>
              </div>
            </div>
          )}

          {/* Step 6: Preview & Publish */}
          {currentStep === 6 && (
            <div className="space-y-6">
              <div className="p-4 bg-gray-50 rounded-lg space-y-4">
                <div>
                  <p className="text-sm text-gray-500">案件標題</p>
                  <p className="font-semibold text-gray-900">{formData.title}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">類型</p>
                  <p className="text-gray-900">
                    {projectCategoryLabels[formData.category]} · {projectTypeLabels[formData.project_type]}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">預算</p>
                  <p className="text-gray-900">
                    {formData.is_open_pricing
                      ? "開放報價"
                      : `NT$ ${formData.budget_min?.toLocaleString()} - ${formData.budget_max?.toLocaleString()}`}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">工期</p>
                  <p className="text-gray-900">{formData.duration_weeks} 週</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">技能需求</p>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {formData.skills.map((skill) => (
                      <Badge key={skill} variant="secondary">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-sm text-gray-500">驗收標準</p>
                  <ul className="mt-1 space-y-1">
                    {formData.acceptance_criteria.map((c, i) => (
                      <li key={i} className="text-sm text-gray-700 flex items-start gap-2">
                        <CheckCircle className="w-4 h-4 text-green-500 mt-0.5" />
                        {c}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="text-sm text-gray-500">里程碑</p>
                  <div className="mt-1 space-y-1">
                    {formData.milestones.map((m, i) => (
                      <p key={i} className="text-sm text-gray-700">
                        {m.title} - {m.percentage}% (NT$ {m.amount.toLocaleString()})
                      </p>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-center gap-4">
                <Button variant="outline" onClick={saveDraft}>
                  <Save className="w-4 h-4 mr-2" />
                  存為草稿
                </Button>
                <Button onClick={handlePublish} disabled={isSubmitting}>
                  {isSubmitting ? "發布中..." : "確認發布"}
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <Button
          variant="outline"
          onClick={prevStep}
          disabled={currentStep === 1}
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          上一步
        </Button>

        <Button variant="ghost" onClick={saveDraft}>
          <Save className="w-4 h-4 mr-2" />
          存草稿
        </Button>

        {currentStep < STEPS.length && (
          <Button onClick={nextStep}>
            下一步
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        )}
      </div>
    </ProjectsLayout>
  );
}
