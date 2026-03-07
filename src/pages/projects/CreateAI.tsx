import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import {
  Sparkles,
  ArrowLeft,
  Wand2,
  CheckCircle,
  Plus,
  Trash2,
  Save,
} from "lucide-react";

// --- 引入串接 API 的 Hook ---
import { postProject } from "@/hooks/useProjects";

type MilestoneDraft = {
  title: string;
  percentage: number; // 0~100
  estimated_days: number;
};

type ProjectDraft = {
  title: string;
  description: string;
  budget_min: number | null;
  budget_max: number | null;
  deadline: string; // yyyy-mm-dd
  skills: string[];
  milestones: MilestoneDraft[];
};

const SKILL_SUGGESTIONS = [
  "React",
  "Next.js",
  "Node.js",
  "Python",
  "FastAPI",
  "PostgreSQL",
  "Docker",
  "AWS",
  "Figma",
];

function clampInt(n: number, min: number, max: number) {
  if (Number.isNaN(n)) return min;
  return Math.max(min, Math.min(max, Math.trunc(n)));
}

export default function CreateAI() {
  const navigate = useNavigate();
  const { toast } = useToast();

  // 1. 初始化發布專案的 Hook (串接圖 1 & 圖 2 的 API)
  const { directPublish, loading: isPublishing } = postProject();

  // ─────────────────────────────────────────────
  // A) 使用者輸入（用於 AI 生成）
  // ─────────────────────────────────────────────
  const [goal, setGoal] = useState("");
  const [scope, setScope] = useState("");

  // ─────────────────────────────────────────────
  // B) 狀態：目前在「輸入/生成」還是「確認/編輯」
  // ─────────────────────────────────────────────
  const [stage, setStage] = useState<"input" | "review">("input");

  // ─────────────────────────────────────────────
  // C) AI 草稿（可編輯）
  // ─────────────────────────────────────────────
  const [draft, setDraft] = useState<ProjectDraft | null>(null);

  const totalMilestonePercentage = useMemo(() => {
    if (!draft) return 0;
    return draft.milestones.reduce((sum, m) => sum + (m.percentage || 0), 0);
  }, [draft]);

  const canPublish = useMemo(() => {
    if (!draft) return false;
    if (!draft.title.trim()) return false;
    if (!draft.description.trim() || draft.description.trim().length < 30) return false;
    if (draft.budget_min == null || draft.budget_max == null) return false;
    if (draft.budget_min <= 0 || draft.budget_max <= 0) return false;
    if (draft.budget_min > draft.budget_max) return false;
    if (!draft.deadline) return false;
    if (draft.skills.length === 0) return false;
    if (draft.milestones.length < 2) return false;
    if (totalMilestonePercentage !== 100) return false;
    return true;
  }, [draft, totalMilestonePercentage]);

  // ─────────────────────────────────────────────
  // 生成草稿（保持原本 Mock 邏輯）
  // ─────────────────────────────────────────────
  const generate = () => {
    if (!goal.trim()) {
      toast({ title: "請先填寫專案目標", variant: "destructive" });
      return;
    }
    if (!scope.trim() || scope.trim().length < 10) {
      toast({ title: "需求範圍建議至少 10 字", variant: "destructive" });
      return;
    }

    const complexity = clampInt(Math.ceil((goal.length + scope.length) / 80), 1, 5);
    const budgetBase = 30000 + complexity * 15000;
    const budgetMin = budgetBase;
    const budgetMax = budgetBase + 25000;

    const dt = new Date();
    dt.setDate(dt.getDate() + 30);
    const yyyy = dt.getFullYear();
    const mm = String(dt.getMonth() + 1).padStart(2, "0");
    const dd = String(dt.getDate()).padStart(2, "0");
    const deadline = `${yyyy}-${mm}-${dd}`;

    const title = goal.length <= 18 ? goal : goal.slice(0, 18) + "…";

    const description = `【專案目標】
${goal}

【需求範圍】
${scope}

【交付期待】
1) 可部署運行的系統
2) README/部署說明
3) 基本測試與驗收流程
`;

    const milestones: MilestoneDraft[] = [
      { title: "M1：需求確認與規格", percentage: 15, estimated_days: 5 },
      { title: "M2：UI/UX & 架構設計", percentage: 20, estimated_days: 7 },
      { title: "M3：開發與整合", percentage: 45, estimated_days: 14 },
      { title: "M4：測試與上線", percentage: 20, estimated_days: 7 },
    ];

    const skills = ["React", "Node.js", "PostgreSQL"].slice(0, 2 + Math.min(1, complexity));

    setDraft({
      title,
      description,
      budget_min: budgetMin,
      budget_max: budgetMax,
      deadline,
      skills,
      milestones,
    });

    setStage("review");
    toast({ title: "草稿已生成，請確認並可編輯後發布 ✅" });
  };

  const updateDraft = <K extends keyof ProjectDraft>(key: K, value: ProjectDraft[K]) => {
    setDraft((prev) => (prev ? { ...prev, [key]: value } : prev));
  };

  const toggleSkill = (skill: string) => {
    if (!draft) return;
    const exists = draft.skills.includes(skill);
    const next = exists ? draft.skills.filter((s) => s !== skill) : [...draft.skills, skill];
    updateDraft("skills", next);
  };

  const updateMilestone = (index: number, patch: Partial<MilestoneDraft>) => {
    if (!draft) return;
    const next = [...draft.milestones];
    next[index] = { ...next[index], ...patch };
    updateDraft("milestones", next);
  };

  const addMilestone = () => {
    if (!draft) return;
    updateDraft("milestones", [
      ...draft.milestones,
      { title: "新里程碑", percentage: 0, estimated_days: 5 },
    ]);
  };

  const removeMilestone = (index: number) => {
    if (!draft) return;
    if (draft.milestones.length <= 2) {
      toast({ title: "里程碑至少要保留 2 個", variant: "destructive" });
      return;
    }
    updateDraft("milestones", draft.milestones.filter((_, i) => i !== index));
  };

  // ─────────────────────────────────────────────
  // 2. 正式串接發布功能 (取代原本的 Mock)
  // ─────────────────────────────────────────────
  const handlePublish = async () => {
    if (!draft) return;

    if (!canPublish) {
      toast({
        title: "請先把必要資訊補齊",
        description: "標題/描述、預算、截止日期、技能、里程碑比例總和需為 100%。",
        variant: "destructive",
      });
      return;
    }

    try {
      const avgBudget = ((draft.budget_min || 0) + (draft.budget_max || 0)) / 2;

      const payload = {
        title: draft.title,
        description: draft.description,
        budget_min: draft.budget_min,
        budget_max: draft.budget_max,
        deadline_at: `${draft.deadline}T23:59:59Z`,
        skills: draft.skills,

        // 修正重點：將狀態設為 'draft'
        // 讓後端 direct-publish 邏輯能順利從 draft 轉換為 published
        status: "draft",

        // 根據後端 Enum 要求
        project_type: "web_development",
        category: "web_development",

        // 補齊資料庫必要欄位
        is_anonymous: false,
        difficulty: "normal",
        budget_range: "range_30k_100k",

        // 里程碑資料
        milestones: draft.milestones.map((m, index) => ({
          title: m.title,
          description: m.title,
          percentage: m.percentage,
          amount: Math.round(avgBudget * (m.percentage / 100)),
          estimated_days: m.estimated_days,
          order_index: index,
        })),
      };

      console.log("🚀 送出修正後的資料 (status: draft):", payload);

      await directPublish(payload);

      toast({ title: "案件發布成功！" });
      navigate("/projects/mine");
    } catch (error: any) {
      const errorData = error.response?.data;
      console.error("API 報錯詳情:", errorData);

      let errorMessage = "發布失敗，請檢查欄位格式";
      if (errorData?.detail) {
        errorMessage = Array.isArray(errorData.detail)
          ? errorData.detail.map((d: any) => `${d.loc.slice(-1)}: ${d.msg}`).join(" | ")
          : errorData.detail;
      }

      toast({
        title: "發布失敗",
        description: errorMessage,
        variant: "destructive",
      });
    }
  };


  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="max-w-6xl mx-auto p-6">
      {/* Header */}
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary-600" />
            AI 發布
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            先生成草稿，再進入「確認與編輯」後發布。
          </p>
        </div>

        <Button variant="outline" onClick={() => navigate("/projects/create")}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          返回模式選擇
        </Button>
      </div>

      {/* Stage A：輸入生成 */}
      {stage === "input" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">輸入專案資訊</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>專案目標 *</Label>
                <Input
                  value={goal}
                  onChange={(e) => setGoal(e.target.value)}
                  placeholder="例如：開發一個電商後台系統"
                />
              </div>

              <div>
                <Label>需求範圍 *</Label>
                <Textarea
                  value={scope}
                  onChange={(e) => setScope(e.target.value)}
                  rows={8}
                  placeholder="例如：商品管理、訂單管理、庫存提醒、報表匯出..."
                />
              </div>

              <Button onClick={generate} className="w-full">
                <Wand2 className="w-4 h-4 mr-2" />
                生成草稿
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">AI 草稿預覽</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-500">尚未生成草稿。</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Stage B：確認與編輯 */}
      {stage === "review" && draft && (
        <div className="space-y-6">
          {/* 操作列 */}
          <div className="flex flex-wrap gap-3 items-center justify-between">
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <CheckCircle className="w-4 h-4 text-green-600" />
              已生成草稿：請確認並可直接編輯每一項
            </div>

            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setStage("input")}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                回到重新生成
              </Button>
              {/* 修改按鈕：加上 isPublishing 狀態控制 */}
              <Button onClick={handlePublish} disabled={!canPublish || isPublishing}>
                {isPublishing ? "發布中..." : <><Save className="w-4 h-4 mr-2" />發布案件</>}
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* 左：可編輯 */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">確認與編輯</CardTitle>
              </CardHeader>

              <CardContent className="space-y-5">
                <div>
                  <Label>案件標題 *</Label>
                  <Input
                    value={draft.title}
                    onChange={(e) => updateDraft("title", e.target.value)}
                    placeholder="例如：電商後台管理系統開發"
                  />
                </div>

                <div>
                  <Label>案件描述 *</Label>
                  <Textarea
                    value={draft.description}
                    onChange={(e) => updateDraft("description", e.target.value)}
                    rows={10}
                    className="whitespace-pre-wrap"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    建議至少 30 字（目前 {draft.description.trim().length} 字）
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <Label>預算最低 (NT$) *</Label>
                    <Input
                      type="number"
                      value={draft.budget_min ?? ""}
                      onChange={(e) =>
                        updateDraft(
                          "budget_min",
                          e.target.value === "" ? null : Number(e.target.value)
                        )
                      }
                    />
                  </div>
                  <div>
                    <Label>預算最高 (NT$) *</Label>
                    <Input
                      type="number"
                      value={draft.budget_max ?? ""}
                      onChange={(e) =>
                        updateDraft(
                          "budget_max",
                          e.target.value === "" ? null : Number(e.target.value)
                        )
                      }
                    />
                  </div>
                </div>

                <div>
                  <Label>截止日期 *</Label>
                  <Input
                    type="date"
                    value={draft.deadline}
                    min={today}
                    onChange={(e) => updateDraft("deadline", e.target.value)}
                  />
                </div>

                <div>
                  <Label>需求技能 *</Label>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {SKILL_SUGGESTIONS.map((s) => (
                      <Badge
                        key={s}
                        variant={draft.skills.includes(s) ? "default" : "outline"}
                        className="cursor-pointer"
                        onClick={() => toggleSkill(s)}
                      >
                        {s}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label>里程碑進度 *</Label>
                    <Button type="button" size="sm" variant="outline" onClick={addMilestone}>
                      <Plus className="w-4 h-4 mr-1" />
                      新增
                    </Button>
                  </div>

                  {draft.milestones.map((m, idx) => (
                    <div key={idx} className="p-3 rounded-lg bg-gray-50 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <Input
                          value={m.title}
                          onChange={(e) => updateMilestone(idx, { title: e.target.value })}
                          placeholder="里程碑名稱"
                        />
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          onClick={() => removeMilestone(idx)}
                        >
                          <Trash2 className="w-4 h-4 text-gray-500" />
                        </Button>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <Label className="text-xs">比例 (%)</Label>
                          <Input
                            type="number"
                            min={0}
                            max={100}
                            value={m.percentage}
                            onChange={(e) =>
                              updateMilestone(idx, {
                                percentage: clampInt(Number(e.target.value), 0, 100),
                              })
                            }
                          />
                        </div>
                        <div>
                          <Label className="text-xs">天數</Label>
                          <Input
                            type="number"
                            min={1}
                            value={m.estimated_days}
                            onChange={(e) =>
                              updateMilestone(idx, {
                                estimated_days: clampInt(Number(e.target.value), 1, 365),
                              })
                            }
                          />
                        </div>
                      </div>
                    </div>
                  ))}

                  <div className="text-sm">
                    里程碑比例總和：
                    <span className={totalMilestonePercentage === 100 ? "text-green-600 font-semibold" : "text-red-600 font-semibold"}>
                      {" "}{totalMilestonePercentage}%
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* 右：總覽 */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">案件總覽（發布前確認）</CardTitle>
              </CardHeader>

              <CardContent className="space-y-5">
                <div>
                  <p className="text-sm text-gray-500">案件標題</p>
                  <p className="font-semibold text-gray-900">{draft.title || "-"}</p>
                </div>

                <div>
                  <p className="text-sm text-gray-500">案件描述</p>
                  <p className="text-sm text-gray-900 whitespace-pre-wrap break-words">
                    {draft.description || "-"}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-500">預算</p>
                    <p className="text-gray-900">
                      {draft.budget_min && draft.budget_max
                        ? `NT$ ${draft.budget_min.toLocaleString()} ~ ${draft.budget_max.toLocaleString()}`
                        : "-"}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">截止日期</p>
                    <p className="text-gray-900">{draft.deadline || "-"}</p>
                  </div>
                </div>

                <div>
                  <p className="text-sm text-gray-500">需求技能</p>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {draft.skills.map((s) => <Badge key={s} variant="secondary">{s}</Badge>)}
                  </div>
                </div>

                <div>
                  <p className="text-sm text-gray-500 mb-2">里程碑</p>
                  <div className="space-y-2">
                    {draft.milestones.map((m, i) => (
                      <div key={i} className="text-sm text-gray-900 flex items-start justify-between gap-4">
                        <span className="break-words">{m.title}</span>
                        <span className="text-gray-600 whitespace-nowrap">{m.percentage}% · {m.estimated_days} 天</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-2 border-t">
                  <div className="text-sm text-gray-600">
                    發布狀態：{" "}
                    <span className={canPublish ? "text-green-700 font-semibold" : "text-red-700 font-semibold"}>
                      {canPublish ? "可發布" : "尚未完成"}
                    </span>
                  </div>
                </div>

                {/* 修改按鈕：加上 isPublishing 狀態控制 */}
                <Button onClick={handlePublish} disabled={!canPublish || isPublishing} className="w-full">
                  {isPublishing ? "發布中..." : <><Save className="w-4 h-4 mr-2" />發布案件</>}
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
