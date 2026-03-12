import { useState, useEffect } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { ProjectsLayout } from "@/components/projects/ProjectsLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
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
  Pencil,
  Check,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type {
  ProjectCategory,
  RankTier,
  CreateProjectFormData,
} from "@/types/projects";
import {
  projectCategoryLabels,
  projectTypeLabels,
  freelancerRoleLabels,
} from "@/types/projects";
import { useToast } from "@/hooks/use-toast";

//// 引入 步驟四寫的
import { postProject, useProjectDetail } from "@/hooks/useProjects";
import { useAuth } from '@clerk/clerk-react';
import api from "@/lib/axios";


/**
 * ✅ Step 順序校正後（總共 7 步）
 */
const STEPS = [
  { id: 1, title: "基本資料", description: "標題、描述、預算、技能" },
  { id: 2, title: "預算評估", description: "檢查預算是否合理" },
  { id: 3, title: "交付標準", description: "驗收標準設定" },
  { id: 4, title: "類型設定", description: "Solo 或 Team" },
  { id: 5, title: "里程碑", description: "規劃階段進度" },
  { id: 6, title: "託管設定", description: "確認付款方式" },
  { id: 7, title: "發布", description: "確認並發布" },
];

const RANK_OPTIONS: RankTier[] = [
  "iron",
  "bronze",
  "silver",
  "gold",
  "platinum",
  "diamond",
  "master",
  "grandmaster",
];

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

/**
 * ✅ 你原本的預設里程碑（保留）
 */
const DEFAULT_MILESTONES = [
  {
    title: "M1: 需求確認",
    description: "確認所有功能需求與技術規格",
    percentage: 10,
    amount: 0,
    estimated_days: 5,
    order_index: 0,
    deadline_at: null as string | null,
  },
  {
    title: "M2: UI/UX 設計",
    description: "完成所有頁面的 UI 設計稿",
    percentage: 20,
    amount: 0,
    estimated_days: 10,
    order_index: 1,
    deadline_at: null as string | null,
  },
  {
    title: "M3: 開發",
    description: "完成核心功能開發",
    percentage: 50,
    amount: 0,
    estimated_days: 14,
    order_index: 2,
    deadline_at: null as string | null,
  },
  {
    title: "M4: 測試與上線",
    description: "完成整合測試與部署上線",
    percentage: 20,
    amount: 0,
    estimated_days: 7,
    order_index: 3,
    deadline_at: null as string | null,
  },
];

/**
 * ➕ 新增：預算評估（粗估邏輯）
 */
type BudgetEvalResult = {
  recommendedMin: number;
  recommendedMax: number;
  status: "low" | "ok" | "high" | "unknown";
  message: string;
  assumptions: string[];
};

function estimateBudget(formData: CreateProjectFormData): BudgetEvalResult {
  const title = (formData.title || "").trim();
  const desc = (formData.description || "").trim();
  const skills = formData.skills || [];
  const weeks = formData.duration_weeks || 4;

  // 複雜度分數（簡單可解釋）
  const descScore = Math.min(3, Math.floor(desc.length / 120)); // 0~3
  const skillsScore = Math.min(4, Math.floor(skills.length / 4)); // 0~4
  const rushScore = weeks <= 2 ? 2 : weeks <= 4 ? 1 : 0; // 趕工溢價
  const baseComplexity = 2 + descScore + skillsScore + rushScore; // 約 2~11

  // 類型倍率（你可以自行調整）
  const categoryMultiplierMap: Record<string, number> = {
    web_development: 1.0,
    app_development: 1.15,
    ui_ux_design: 0.9,
    data_science: 1.2,
    devops: 1.25,
  };
  const catMul = categoryMultiplierMap[String(formData.category)] ?? 1.0;

  // Team 專案溝通協作成本
  const teamMul = formData.project_type === "team" ? 1.15 : 1.0;

  // 有效工時假設：20~30 hr / week
  const hoursLow = weeks * 20 * (baseComplexity / 4);
  const hoursHigh = weeks * 30 * (baseComplexity / 4);

  // 依技能粗略調整時薪
  let hourly = 900;
  const hasBackend = skills.some((s) =>
    [
      "Node.js",
      "Express",
      "NestJS",
      "Python",
      "Django",
      "FastAPI",
      "Java",
      "Spring Boot",
      "PostgreSQL",
      "MySQL",
      "MongoDB",
      "Redis",
    ].includes(s)
  );
  const hasDevOps = skills.some((s) =>
    ["Docker", "Kubernetes", "AWS", "GCP", "Vercel"].includes(s)
  );
  const hasUI = skills.some((s) => ["Figma", "Adobe XD"].includes(s));

  if (hasBackend) hourly = 1100;
  if (hasUI && !hasBackend) hourly = 900;
  if (hasDevOps) hourly = Math.max(hourly, 1300);
  if (skills.includes("C++") || skills.includes("Rust"))
    hourly = Math.max(hourly, 1400);

  const recommendedMin = Math.round(hoursLow * hourly * catMul * teamMul);
  const recommendedMax = Math.round(hoursHigh * hourly * catMul * teamMul);

  const assumptions = [
    "估算以描述字數、技能數量、工期做複雜度推估",
    "以 20~30 小時/週作為有效交付工時",
    `估算時薪約 NT$ ${hourly}/hr（依技能粗略調整）`,
  ];

  if (!title || desc.length < 50 || skills.length === 0) {
    return {
      recommendedMin,
      recommendedMax,
      status: "unknown",
      message:
        "資料不足：請先在 Step 1 填完描述（至少 50 字）並選擇技能，才能做更準確評估。",
      assumptions,
    };
  }

  // 開放報價：只提供建議區間
  if (formData.is_open_pricing) {
    return {
      recommendedMin,
      recommendedMax,
      status: "unknown",
      message: "你目前選擇「開放報價」，系統仍提供建議區間供你參考。",
      assumptions,
    };
  }

  const userMin = formData.budget_min ?? null;
  const userMax = formData.budget_max ?? null;

  if (userMin == null || userMax == null) {
    return {
      recommendedMin,
      recommendedMax,
      status: "unknown",
      message: "尚未填寫預算範圍，系統仍提供建議區間供你參考。",
      assumptions,
    };
  }

  if (userMax < recommendedMin) {
    return {
      recommendedMin,
      recommendedMax,
      status: "low",
      message:
        "你的預算可能偏低：可能較難吸引合格接案者，或容易產生縮規/延遲風險。",
      assumptions,
    };
  }

  if (userMin > recommendedMax) {
    return {
      recommendedMin,
      recommendedMax,
      status: "high",
      message:
        "你的預算可能偏高：若需求未包含更高難度項目，可能會付出超出市場行情的費用。",
      assumptions,
    };
  }

  return {
    recommendedMin,
    recommendedMax,
    status: "ok",
    message:
      "你的預算區間大致合理：通常能吸引投標，後續可用里程碑與驗收標準再微調。",
    assumptions,
  };
}

/**
 * ✅ Step2：預算評估面板（可編輯「你的設定」預算）
 * ⚠️ 必須是獨立元件，不能在 JSX 內寫 const/return
 */
type BudgetEvaluationPanelProps = {
  formData: CreateProjectFormData;

  isEditingBudget: boolean;
  onStartEdit: () => void;
  onCancelEdit: () => void;

  editBudgetMin: number | null;
  editBudgetMax: number | null;
  onChangeEditMin: (v: number | null) => void;
  onChangeEditMax: (v: number | null) => void;

  onSaveEdit: () => void;
  onApplySuggestedBudget: (min: number, max: number) => void;
};

function BudgetEvaluationPanel(props: BudgetEvaluationPanelProps) {
  const {
    formData,
    isEditingBudget,
    onStartEdit,
    onCancelEdit,
    editBudgetMin,
    editBudgetMax,
    onChangeEditMin,
    onChangeEditMax,
    onSaveEdit,
    onApplySuggestedBudget,
  } = props;

  const r = estimateBudget(formData);

  const badgeVariant =
    r.status === "low"
      ? "destructive"
      : r.status === "high"
        ? "secondary"
        : "default";

  const badgeText =
    r.status === "low"
      ? "偏低"
      : r.status === "high"
        ? "偏高"
        : r.status === "ok"
          ? "合理"
          : "待補資料";

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-base font-semibold text-gray-900">
              系統建議預算區間
            </h3>
            <Badge variant={badgeVariant as any}>{badgeText}</Badge>
          </div>
          <p className="text-sm text-gray-600 mt-1">{r.message}</p>
        </div>

        {!formData.is_open_pricing && (
          <Button
            type="button"
            variant="outline"
            onClick={() =>
              onApplySuggestedBudget(r.recommendedMin, r.recommendedMax)
            }
            disabled={r.status === "unknown"}
          >
            套用建議區間
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* 左：建議區間 */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-gray-700">建議區間</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold text-gray-900">
              NT$ {r.recommendedMin.toLocaleString()} ~{" "}
              {r.recommendedMax.toLocaleString()}
            </div>
            <p className="text-xs text-gray-500 mt-2">
              這是以目前 Step1 的內容粗估；你之後在 Step3(交付標準) /
              Step5(里程碑) 越清楚，價格越穩。
            </p>
          </CardContent>
        </Card>

        {/* 右：你的設定（可編輯） */}
        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm text-gray-700">你的設定</CardTitle>

              {!formData.is_open_pricing && !isEditingBudget && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={onStartEdit}
                >
                  <Pencil className="w-4 h-4" />
                </Button>
              )}
            </div>
          </CardHeader>

          <CardContent>
            {formData.is_open_pricing ? (
              <div className="text-sm text-gray-700">你目前選擇「開放報價」</div>
            ) : isEditingBudget ? (
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <span className="text-gray-500">NT$</span>
                  <Input
                    type="number"
                    value={editBudgetMin ?? ""}
                    placeholder="最低"
                    onChange={(e) =>
                      onChangeEditMin(
                        e.target.value === "" ? null : Number(e.target.value)
                      )
                    }
                  />
                  <span className="text-gray-500">~</span>
                  <Input
                    type="number"
                    value={editBudgetMax ?? ""}
                    placeholder="最高"
                    onChange={(e) =>
                      onChangeEditMax(
                        e.target.value === "" ? null : Number(e.target.value)
                      )
                    }
                  />
                </div>

                <div className="flex items-center gap-2">
                  <Button type="button" size="sm" onClick={onSaveEdit}>
                    <Check className="w-4 h-4 mr-1" />
                    儲存
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={onCancelEdit}
                  >
                    <X className="w-4 h-4 mr-1" />
                    取消
                  </Button>
                </div>
              </div>
            ) : (
              <div className="text-xl font-bold text-gray-900">
                NT$ {(formData.budget_min ?? 0).toLocaleString()} ~{" "}
                {(formData.budget_max ?? 0).toLocaleString()}
              </div>
            )}

            <div className="mt-3 text-xs text-gray-500 space-y-1">
              <div>工期：{formData.duration_weeks} 週</div>
              <div>技能：{formData.skills.length} 項</div>
              <div>描述字數：{formData.description.length} 字</div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="p-4 bg-gray-50 rounded-lg">
        <div className="text-sm font-semibold text-gray-900 mb-2">
          估算依據（讓新手業主看得懂）
        </div>
        <ul className="text-sm text-gray-600 space-y-1 list-disc pl-5">
          {r.assumptions.map((a, i) => (
            <li key={i}>{a}</li>
          ))}
        </ul>
      </div>

      <div className="p-4 bg-primary-50 rounded-lg">
        <div className="text-sm font-semibold text-primary-800 mb-2">
          你可以這樣調整更合理
        </div>
        <ul className="text-sm text-primary-700 space-y-1 list-disc pl-5">
          <li>需求越清楚（驗收標準越明確），接案者報價越接近</li>
          <li>技能先選「必要技能」，避免技能過多導致價格膨脹</li>
          <li>工期太短通常會有趕工溢價（預算要更高）</li>
        </ul>
      </div>
    </div>
  );
}

export default function ProjectCreate() {
  const navigate = useNavigate();
  const { id: editId } = useParams<{ id: string }>();
  const { toast } = useToast();

  // Load draft project details if editing
  const { project: draftProject, loading: draftLoading } = useProjectDetail(editId);

  const [isEditingBudget, setIsEditingBudget] = useState(false);
  const [editBudgetMin, setEditBudgetMin] = useState<number | null>(null);
  const [editBudgetMax, setEditBudgetMax] = useState<number | null>(null);

  const [currentStep, setCurrentStep] = useState(1);
  //// 使用 Hook
  //   const [isSubmitting, setIsSubmitting] = useState(false);
  const { editProject, directPublish, publish, loading: isSubmitting } = postProject();
  const { isLoaded, userId } = useAuth(); // 加上這行

  const [skillOptions, setSkillOptions] = useState<string[]>([]);
  useEffect(() => {
    const fetchSkills = async () => {
      try {
        const resp = await api.get("/skills", { params: { category: "language,framework" } });
        const names = (resp.data || []).map((s: any) => s.name as string);
        setSkillOptions(names);
      } catch {
        setSkillOptions(["React", "Node.js", "Python", "PostgreSQL"]);
      }
    };
    fetchSkills();
  }, []);

  // ✅ 表單狀態（保留你的結構）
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

  // Pre-fill form when draft is loaded
  useEffect(() => {
    if (draftProject) {
      if (draftProject.status !== "draft") {
         toast({ title: "專案不處於草稿狀態無法編輯", variant: "destructive" });
         navigate(`/projects/${editId}/room`);
         return;
      }
      
      const loadDraftData = async () => {
        let draftMilestones = DEFAULT_MILESTONES;
        try {
          if (editId) {
            const msResp = await api.get(`/projects/${editId}/milestones`);
            if (msResp.data && Array.isArray(msResp.data) && msResp.data.length > 0) {
              draftMilestones = msResp.data.map((m: any, idx: number) => ({
                title: m.title,
                description: m.description || "",
                percentage: m.weight || m.percentage || 0,
                amount: m.amount || 0,
                estimated_days: m.timeout_days || m.estimated_days || 5,
                order_index: idx,
                deadline_at: m.due_date || m.deadline_at || null,
              }));
            }
          }
        } catch (e) {
          console.error("Failed to load milestones", e);
        }

        setFormData({
          title: draftProject.title || "",
          category: draftProject.category || "web_development",
          description: draftProject.description || "",
          budget_min: draftProject.budget_min || null,
          budget_max: draftProject.budget_max || null,
          is_open_pricing: draftProject.budget_min === null && draftProject.budget_max === null,
          duration_weeks: draftProject.duration_weeks || 4,
          skills: draftProject.skills || [],
          difficulty: "medium",
          acceptance_criteria: draftProject.acceptance_criteria || [],
          project_type: draftProject.project_type || "solo",
          team_roles: draftProject.team_roles || [],
          milestones: draftMilestones,
          escrow_confirmed: false,
          has_poc: !!draftProject.is_poc,
          poc_description: "",
        });
      };
      
      loadDraftData();
    }
  }, [draftProject, editId, navigate, toast]);

  // ✅ AI loading state（保留）
  const [isGeneratingCriteria, setIsGeneratingCriteria] = useState(false);
  const [isGeneratingDescription, setIsGeneratingDescription] = useState(false);

  // useEffect(() => {
  //   document.title = "發布案件 - TrustCase";
  // }, []);
  // 1. 頁面保護：如果 Clerk 還沒載入完，先顯示 Loading
  // 2. 如果沒登入，直接導向登入頁面
  useEffect(() => {
    if (isLoaded && !userId) {
      toast({ title: "請先登入再發布案件", variant: "destructive" });
      navigate("/sign-in"); // 導向你的登入路徑
    }
  }, [isLoaded, userId, navigate]);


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

  // ✅ 你原本的 AI 驗收標準生成（保留）
  const generateCriteria = async () => {
    if (!formData.description) {
      toast({ title: "請先填寫案件描述", variant: "destructive" });
      return;
    }
    setIsGeneratingCriteria(true);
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

  // ✅ 你原本的 AI 描述生成（保留）
  const generateDescription = async () => {
    if (!formData.title) {
      toast({
        title: "建議先填案件標題，AI 會更好產生描述",
        variant: "destructive",
      });
      return;
    }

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
    updateForm("team_roles", formData.team_roles.filter((_, i) => i !== index));
  };

  const updateMilestone = (index: number, field: string, value: unknown) => {
    const newMilestones = [...formData.milestones];
    (newMilestones[index] as Record<string, unknown>)[field] = value;
    updateForm("milestones", newMilestones);
  };

  // ✅ 里程碑金額計算（保留）
  const calculateMilestoneAmounts = () => {
    const totalBudget = formData.budget_min || 0;
    const newMilestones = formData.milestones.map((m) => ({
      ...m,
      amount: Math.round((totalBudget * m.percentage) / 100),
    }));
    updateForm("milestones", newMilestones);
  };

  /**
   * 🔁 取代：validateStep（步驟校正後）
   */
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
        // 預算評估：不強制卡關
        return true;

      case 3:
        if (formData.acceptance_criteria.length === 0) {
          toast({ title: "請至少填寫一項驗收標準", variant: "destructive" });
          return false;
        }
        return true;

      case 4:
        if (formData.project_type === "team" && formData.team_roles.length === 0) {
          toast({ title: "Team 專案需要至少一個角色", variant: "destructive" });
          return false;
        }
        return true;

      case 5: {
        const totalPercentage = formData.milestones.reduce((sum, m) => sum + m.percentage, 0);
        if (totalPercentage !== 100) {
          toast({ title: "里程碑比例總和需為 100%", variant: "destructive" });
          return false;
        }
        return true;
      }

      case 6:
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
    if (!validateStep()) return;

    if (currentStep === 5) {
      calculateMilestoneAmounts();
    }

    setCurrentStep((prev) => Math.min(prev + 1, STEPS.length));
  };

  const prevStep = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  };

  //// === 核心動作：儲存草稿 (Save Draft) ===
  const saveDraft = async () => {
    if (!isLoaded || !userId) {
      toast({ title: "請先登入", variant: "destructive" });
      return;
    }
    // 發布前最後一次校準金額 (確保金額不是 0)
    calculateMilestoneAmounts();
    console.log("我要送出的資料：", formData);


    const budgetMax = Number(formData.budget_max || formData.budget_min || 0);
    const payload = {
      title: formData.title,
      description: formData.description,
      budget_min: Number(formData.budget_min || 0),
      budget_max: budgetMax,
      project_type: ({
        web_development: "web_development",
        app_development: "app_development",
        ui_ux: "ui_ux_design",
        backend_api: "web_development",
        database: "sql_design",
        devops: "devops",
        ai_ml: "ai_ml",
        other: "other",
      } as Record<string, string>)[formData.category] || "other",
      budget_type: "fixed",
      currency: "TWD",
      skills: formData.skills,
      milestones: formData.milestones.map((m) => ({
        title: m.title,
        description: m.description || "",
        percentage: m.percentage,
        amount: m.amount || Math.round(budgetMax * (m.percentage / 100)),
        estimated_days: m.estimated_days,
        due_date: m.deadline_at || undefined,
      })),
    };

    console.log("🚀 送出資料：", payload);

    try {
      if (editId) {
        await editProject(editId, payload);
        toast({ title: "草稿更新成功！" });
      }
    } catch (err: any) {
      // 這裡我們把那兩個 Array(2) 的錯誤印出來看
      console.error("❌ 後端報錯細節：", err.response?.data?.detail);
      // 把錯誤轉成字串避免 React 崩潰
      const errorMsg = err.response?.data?.detail?.[0]?.msg || "資料格式不對";
      const field = err.response?.data?.detail?.[0]?.loc?.[1] || "";

      toast({
        title: "儲存失敗",
        description: `欄位 ${field}: ${errorMsg}`,
        variant: "destructive"
      });
    }
  };

  //// === 核心動作：確認發布 (Handle Publish) ===
  // const handlePublish = async () => {
  //   if (!validateStep()) return;

  //   setIsSubmitting(true);
  //   await new Promise((r) => setTimeout(r, 1500));
  //   setIsSubmitting(false);
  //   toast({ title: "案件發布成功！" });
  //   navigate("/projects/mine");
  // };
  // const handlePublish = async () => {
  //   if (!validateStep()) return;
  //   if (!userId) return toast({ title: "請登入" });
  //   // 發布前最後一次校準金額
  //   calculateMilestoneAmounts();

  //   const payload = {
  //     title: formData.title,
  //     description: formData.description,
  //     budget_amount: Number(formData.budget_min || formData.budget_amount || 0),
  //     budget_type: "fixed",
  //     project_type: "web_development",
  //     currency: "TWD",
  //     // 檢查有沒有漏掉後端要求的 category_id 或其他欄位
  //   };

  //   console.log("🚀 即將送出的 Payload:", payload); 
  //   await addProject(payload);


  //   try {
  //     const payload = { ...formData, status: "PENDING" };
  //     const result = await addProject(payload);
  //     toast({ title: "案件發布成功！", description: `編號：${result.id}` });
  //     navigate("/projects/mine");
  //   } catch (err: any) {
  //     toast({ 
  //       title: "發布失敗", 
  //       description: err.response?.data?.detail || "伺服器拒絕請求", 
  //       variant: "destructive" 
  //     });
  //   }
  // };
  const handlePublish = async () => {
    if (!validateStep()) return;
    if (!userId) return toast({ title: "請登入" });

    const budgetMax = Number(formData.budget_max || formData.budget_min || 0);
    const payload = {
      title: formData.title,
      description: formData.description,
      budget_min: Number(formData.budget_min || 0),
      budget_max: budgetMax,
      budget_type: "fixed",
      currency: "TWD",
      project_type: ({
        web_development: "web_development",
        app_development: "app_development",
        ui_ux: "ui_ux_design",
        backend_api: "web_development",
        database: "sql_design",
        devops: "devops",
        ai_ml: "ai_ml",
        other: "other",
      } as Record<string, string>)[formData.category] || "other",
      skills: formData.skills,
      milestones: formData.milestones.map((m) => ({
        title: m.title,
        description: m.description || "",
        percentage: m.percentage,
        amount: m.amount || Math.round(budgetMax * (m.percentage / 100)),
        estimated_days: m.estimated_days,
        due_date: m.deadline_at || undefined,
      })),
    };

    console.log("🚀 大哥大幫你檢查最後 Payload:", payload);

    try {
      if (editId) {
        await editProject(editId, payload);
        await publish(editId);
        toast({ title: "發布成功！" });
        navigate(`/projects/${editId}/room`);
      }
    } catch (err: any) {
      // 這裡一定要展開 detail 看看到底是哪兩個欄位！
      console.log("❌ 報錯欄位詳情:", err.response?.data?.detail);
    }
  };

  return (
    <ProjectsLayout>
      {/* Progress Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" asChild className="-ml-2 text-gray-500">
               <Link to={editId ? `/projects/${editId}/room` : "/projects/mine"}><ArrowLeft className="w-4 h-4 mr-1"/> 取消編輯</Link>
            </Button>
            <h1 className="text-2xl font-bold text-gray-900">編輯案件</h1>
          </div>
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
          {/* ✅ Step 1 */}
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

                <div className="relative">
                  <Textarea
                    id="description"
                    placeholder="詳細描述您的需求..."
                    value={formData.description}
                    onChange={(e) => updateForm("description", e.target.value)}
                    rows={8}
                    className="pr-28"
                  />

                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    onClick={generateDescription}
                    disabled={isGeneratingDescription}
                    className="absolute bottom-3 right-3 z-10"
                  >
                    <Sparkles className="w-4 h-4 mr-2" />
                    {isGeneratingDescription ? "生成中..." : "AI 生成"}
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
                      onChange={(e) =>
                        updateForm("budget_min", Number(e.target.value) || null)
                      }
                      disabled={formData.is_open_pricing}
                    />
                    <span className="text-gray-500">~</span>
                    <Input
                      type="number"
                      placeholder="50,000"
                      value={formData.budget_max || ""}
                      onChange={(e) =>
                        updateForm("budget_max", Number(e.target.value) || null)
                      }
                      disabled={formData.is_open_pricing}
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2 mt-2">
                  <Checkbox
                    id="openPricing"
                    checked={formData.is_open_pricing}
                    onCheckedChange={(checked) =>
                      updateForm("is_open_pricing", !!checked)
                    }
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
                  {skillOptions.map((skill) => (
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

              <div className="flex items-start gap-2 p-3 bg-amber-50 rounded-lg">
                <Info className="w-4 h-4 text-amber-600 mt-0.5" />
                <p className="text-sm text-amber-700">
                  建議下一步先看「預算評估」，確認你填的預算是否符合市場，再繼續設定驗收標準。
                </p>
              </div>
            </div>
          )}

          {/* ✅ Step 2：只渲染元件（不在 JSX 裡寫 const/return） */}
          {currentStep === 2 && (
            <BudgetEvaluationPanel
              formData={formData}
              isEditingBudget={isEditingBudget}
              onStartEdit={() => {
                setIsEditingBudget(true);
                setEditBudgetMin(formData.budget_min);
                setEditBudgetMax(formData.budget_max);
              }}
              onCancelEdit={() => {
                setIsEditingBudget(false);
                setEditBudgetMin(null);
                setEditBudgetMax(null);
              }}
              editBudgetMin={editBudgetMin}
              editBudgetMax={editBudgetMax}
              onChangeEditMin={setEditBudgetMin}
              onChangeEditMax={setEditBudgetMax}
              onSaveEdit={() => {
                if (formData.is_open_pricing) {
                  toast({
                    title: "你目前是「開放報價」，不需要填預算",
                    variant: "destructive",
                  });
                  return;
                }
                if (editBudgetMin == null || editBudgetMax == null) {
                  toast({ title: "請填寫完整的預算區間", variant: "destructive" });
                  return;
                }
                if (editBudgetMin <= 0 || editBudgetMax <= 0) {
                  toast({ title: "預算必須大於 0", variant: "destructive" });
                  return;
                }
                if (editBudgetMin > editBudgetMax) {
                  toast({
                    title: "最低預算不可大於最高預算",
                    variant: "destructive",
                  });
                  return;
                }

                updateForm("budget_min", editBudgetMin);
                updateForm("budget_max", editBudgetMax);
                setIsEditingBudget(false);
                toast({ title: "已更新你的預算設定" });
              }}
              onApplySuggestedBudget={(min, max) => {
                updateForm("budget_min", min);
                updateForm("budget_max", max);
                toast({ title: "已套用建議預算區間" });
              }}
            />
          )}

          {/* ✅ Step 3 */}
          {currentStep === 3 && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-primary-600" />
                  <span className="text-sm text-gray-600">
                    AI 輔助產出驗收標準
                  </span>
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

          {/* ✅ Step 4 */}
          {currentStep === 4 && (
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
                      // Team 先不讓它被選中，所以永遠用未選中的樣式（或你也可以改成 disabled 灰掉）
                      "border-gray-200 hover:border-gray-300"
                    )}
                    onClick={() => {
                      toast({ title: "此功能暫時尚未開啟", variant: "destructive" });
                    }}
                  >
                    <div className="flex items-center gap-3 mb-2">
                      <Users className="w-6 h-6 text-purple-600" />
                      <span className="font-semibold">Team</span>
                    </div>
                    <p className="text-sm text-gray-600">找一個團隊多角色協作</p>
                    <p className="text-xs text-gray-400 mt-1">適合：中等到複雜規模的專案</p>
                  </div>

                </div>
              </div>

              {formData.project_type === "team" && (
                <div className="space-y-4">
                  <Label>團隊角色需求</Label>

                  {formData.team_roles.map((role, index) => (
                    <div
                      key={index}
                      className="grid grid-cols-4 gap-3 items-end p-3 bg-gray-50 rounded-lg"
                    >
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
                          onChange={(e) =>
                            updateTeamRole(index, "headcount", Number(e.target.value))
                          }
                        />
                      </div>

                      <div>
                        <Label className="text-xs">最低牌位</Label>
                        <Select
                          value={role.min_rank_tier}
                          onValueChange={(v) =>
                            updateTeamRole(index, "min_rank_tier", v)
                          }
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

          {/* ✅ Step 5 */}
          {currentStep === 5 && (
            <div className="space-y-6">
              <div className="space-y-4">
                {formData.milestones.map((m, index) => (
                  <div
                    key={index}
                    className="grid grid-cols-12 gap-3 items-end p-3 bg-gray-50 rounded-lg"
                  >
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
                        onChange={(e) =>
                          updateMilestone(index, "percentage", Number(e.target.value))
                        }
                      />
                    </div>

                    <div className="col-span-2">
                      <Label className="text-xs">天數</Label>
                      <Input
                        type="number"
                        min={1}
                        value={m.estimated_days || ""}
                        onChange={(e) =>
                          updateMilestone(index, "estimated_days", Number(e.target.value))
                        }
                      />
                    </div>

                    <div className="col-span-3">
                      <Label className="text-xs">金額 (Step6 前自動計算)</Label>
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
                      {
                        title: "",
                        description: "",
                        percentage: 0,
                        amount: 0,
                        estimated_days: 5,
                        order_index: formData.milestones.length,
                        deadline_at: null,
                      },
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

              <div className="flex items-start gap-2 p-3 bg-amber-50 rounded-lg">
                <Info className="w-4 h-4 text-amber-600 mt-0.5" />
                <p className="text-sm text-amber-700">
                  里程碑比例總和要等於 100%，系統會在你下一步時用 budget_min 自動計算各階段金額。
                </p>
              </div>
            </div>
          )}

          {/* ✅ Step 6 */}
          {currentStep === 6 && (
            <div className="space-y-6">
              <div className="p-4 bg-gray-50 rounded-lg">
                <h3 className="font-semibold text-gray-900 mb-3">託管付款說明</h3>
                <ul className="space-y-2 text-sm text-gray-600">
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
                  onCheckedChange={(checked) =>
                    updateForm("escrow_confirmed", !!checked)
                  }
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

          {/* ✅ Step 7 */}
          {currentStep === 7 && (
            <div className="space-y-6">
              <div className="p-4 bg-gray-50 rounded-lg space-y-4">
                <div>
                  <p className="text-sm text-gray-500">案件標題</p>
                  <p className="font-semibold text-gray-900">{formData.title}</p>
                </div>

                <div>
                  <p className="text-sm text-gray-500">案件描述</p>

                  <div
                    className="
                      mt-1
                      text-gray-900
                      whitespace-pre-line
                      max-h-40
                      overflow-y-auto
                      rounded-md
                      border
                      border-gray-200
                      bg-white
                      p-3
                      text-sm
                    "
                  >
                    {formData.description || "-"}
                  </div>
                </div>

                <div>
                  <p className="text-sm text-gray-500">類型</p>
                  <p className="text-gray-900">
                    {projectCategoryLabels[formData.category]} ·{" "}
                    {projectTypeLabels[formData.project_type]}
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

              {/* //// 發布按鈕串接*/}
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
        <Button variant="outline" onClick={prevStep} disabled={currentStep === 1}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          上一步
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
