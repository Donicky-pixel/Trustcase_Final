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
import { directPublishProject } from "@/components/projects/projects.api";

type MilestoneDraft = {
  title: string;
  percentage: number;
  estimated_days: number;
};

type ProjectDraft = {
  title: string;
  description: string;
  budget_min: number | null;
  budget_max: number | null;
  is_open_bidding: boolean;
  deadline: string;
  skills: string[];
  milestones: MilestoneDraft[];
};

const SKILL_SUGGESTIONS = [
  "React", "Next.js", "Node.js", "Python", "FastAPI", "PostgreSQL", "Docker", "AWS", "Figma",
];

function clampInt(n: number, min: number, max: number) {
  if (Number.isNaN(n)) return min;
  return Math.max(min, Math.min(max, Math.trunc(n)));
}

export default function CreateAI() {
  const navigate = useNavigate();
  const { toast } = useToast();

  const [goal, setGoal] = useState("");
  const [scope, setScope] = useState("");
  const [stage, setStage] = useState<"input" | "review">("input");
  const [draft, setDraft] = useState<ProjectDraft | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const totalMilestonePercentage = useMemo(() => {
    if (!draft) return 0;
    return draft.milestones.reduce((sum, m) => sum + (m.percentage || 0), 0);
  }, [draft]);

  const canPublish = useMemo(() => {
    if (!draft) return false;
    if (!draft.title.trim()) return false;
    if (!draft.description.trim() || draft.description.trim().length < 30) return false;
    if (!draft.is_open_bidding) {
      if (draft.budget_min == null || draft.budget_max == null) return false;
      if (draft.budget_min <= 0 || draft.budget_max <= 0) return false;
      if (draft.budget_min > draft.budget_max) return false;
    }
    if (!draft.deadline) return false;
    if (draft.skills.length === 0) return false;
    if (draft.milestones.length < 2) return false;
    if (totalMilestonePercentage !== 100) return false;
    return true;
  }, [draft, totalMilestonePercentage]);

  const generate = () => {
    if (!goal.trim()) {
      toast({ title: "請先填寫專案目標", variant: "destructive" });
      return;
    }
    const complexity = clampInt(Math.ceil((goal.length + scope.length) / 80), 1, 5);
    const budgetBase = 45000;
    const dt = new Date();
    dt.setDate(dt.getDate() + 30);
    const deadline = dt.toISOString().slice(0, 10);

    setDraft({
      title: goal.length <= 18 ? goal : goal.slice(0, 18) + "…",
      description: `【專案目標】\n${goal}\n\n【需求範圍】\n${scope}\n\n【交付期待】\n1) 可部署運行的系統\n2) README/部署說明\n3) 基本測試與驗收流程\n`,
      budget_min: budgetBase,
      budget_max: budgetBase + 25000,
      is_open_bidding: false,
      deadline,
      skills: ["React", "Node.js", "PostgreSQL"],
      milestones: [
        { title: "M1：需求確認與規格", percentage: 15, estimated_days: 5 },
        { title: "M2：UI/UX & 架構設計", percentage: 20, estimated_days: 7 },
        { title: "M3：開發與整合", percentage: 45, estimated_days: 14 },
        { title: "M4：測試與上線", percentage: 20, estimated_days: 7 },
      ],
    });
    setStage("review");
    toast({ title: "草稿已生成" });
  };

  const updateDraft = <K extends keyof ProjectDraft>(key: K, value: ProjectDraft[K]) => {
    setDraft((prev) => (prev ? { ...prev, [key]: value } : prev));
  };

  const updateMilestone = (index: number, patch: Partial<MilestoneDraft>) => {
    if (!draft) return;
    const next = [...draft.milestones];
    next[index] = { ...next[index], ...patch };
    updateDraft("milestones", next);
  };

  const toggleSkill = (skill: string) => {
    if (!draft) return;
    const next = draft.skills.includes(skill)
      ? draft.skills.filter((s) => s !== skill)
      : [...draft.skills, skill];
    updateDraft("skills", next);
  };

  // --- 修改：實作真正的發布邏輯 ---
  const handlePublish = async () => {
    if (!draft || !canPublish || isSubmitting) return;

    try {
      setIsSubmitting(true);
      
      await directPublishProject(draft);

      toast({ 
        title: "案件發布成功！",
        variant: "default" 
      });
      
      navigate("/projects/mine");
    } catch (error: any) {
      console.error("發布 API 錯誤:", error);
      toast({ 
        title: "發布失敗", 
        description: error.response?.data?.detail || "伺服器發生錯誤，請稍後再試。",
        variant: "destructive" 
      });
    } finally {
      setIsSubmitting(false);
    }
  };


  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="max-w-7xl mx-auto p-6">
      <div className="mb-6 flex justify-between items-center">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-primary-600" /> AI 發布
        </h1>
        <Button variant="outline" onClick={() => navigate("/projects/create")}>
          <ArrowLeft className="w-4 h-4 mr-2" /> 返回模式選擇
        </Button>
      </div>

      {stage === "input" ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Card>
            <CardHeader><CardTitle>輸入專案資訊</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <Label>專案目標 *</Label>
              <Input value={goal} onChange={(e) => setGoal(e.target.value)} placeholder="例如：開發一個電商後台系統" />
              <Label>需求範圍 *</Label>
              <Textarea value={scope} onChange={(e) => setScope(e.target.value)} rows={8} placeholder="描述具體功能需求..." />
              <Button onClick={generate} className="w-full">生成草稿</Button>
            </CardContent>
          </Card>
          <Card><CardContent className="flex items-center justify-center h-64 text-gray-400">尚未生成草稿</CardContent></Card>
        </div>
      ) : draft && (
        <div className="space-y-6">
          <div className="flex justify-between items-center bg-green-50/50 p-4 rounded-lg border border-green-100">
            <div className="flex items-center gap-2 text-sm text-green-700 font-medium">
              <CheckCircle className="w-5 h-5" /> 草稿已生成：您可以直接調整細節
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setStage("input")} disabled={isSubmitting}>重新生成</Button>
              <Button onClick={handlePublish} disabled={!canPublish || isSubmitting} className="bg-blue-600 hover:bg-blue-700">
                {isSubmitting ? "發布中..." : "發布案件"}
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
            {/* 左側：編輯區 */}
            <Card className="shadow-sm">
              <CardHeader><CardTitle className="text-lg">確認與編輯</CardTitle></CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label className="font-bold text-gray-700">案件標題 *</Label>
                  <Input value={draft.title} onChange={(e) => updateDraft("title", e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label className="font-bold text-gray-700">案件描述 *</Label>
                  <Textarea value={draft.description} rows={12} onChange={(e) => updateDraft("description", e.target.value)} />
                  <p className="text-[12px] text-gray-400 italic">建議至少 30 字（目前 {draft.description.trim().length} 字）</p>
                </div>

                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="font-bold text-gray-700">預算最低 (NT$)</Label>
                      <Input type="number" value={draft.budget_min ?? ""} onChange={(e) => updateDraft("budget_min", e.target.value === "" ? null : Number(e.target.value))} />
                    </div>
                    <div className="space-y-2">
                      <Label className="font-bold text-gray-700">預算最高 (NT$)</Label>
                      <Input type="number" value={draft.budget_max ?? ""} onChange={(e) => updateDraft("budget_max", e.target.value === "" ? null : Number(e.target.value))} />
                    </div>
                  </div>
                  <div className="flex items-start space-x-3 bg-blue-50/40 p-4 rounded-lg border border-blue-100">
                    <Checkbox id="openBidding" checked={draft.is_open_bidding} onCheckedChange={(checked) => updateDraft("is_open_bidding", checked as boolean)} />
                    <div className="grid gap-1.5 leading-none">
                      <Label htmlFor="openBidding" className="text-sm font-bold text-blue-900 cursor-pointer">開放報價 (建議)</Label>
                      <p className="text-xs text-blue-600">允許接案者根據專業評估提出報價，預算區間僅供參考。</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="font-bold text-gray-700">截止日期 *</Label>
                  <Input type="date" value={draft.deadline} min={today} onChange={(e) => updateDraft("deadline", e.target.value)} />
                </div>

                <div className="space-y-2">
                  <Label className="font-bold text-gray-700">需求技能 *</Label>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {SKILL_SUGGESTIONS.map((s) => (
                      <Badge key={s} variant={draft.skills.includes(s) ? "default" : "outline"} className="cursor-pointer py-1.5 px-3" onClick={() => toggleSkill(s)}>{s}</Badge>
                    ))}
                  </div>
                </div>

                <div className="space-y-4 pt-2">
                  <div className="flex items-center justify-between">
                    <Label className="font-bold text-gray-700">里程碑規劃 *</Label>
                    <Button variant="outline" size="sm" onClick={() => updateDraft("milestones", [...draft.milestones, { title: "新階段", percentage: 0, estimated_days: 7 }])}><Plus className="w-4 h-4 mr-1" />新增階段</Button>
                  </div>
                  {draft.milestones.map((m, idx) => (
                    <div key={idx} className="p-4 rounded-lg bg-gray-50 space-y-3 border border-gray-100">
                      <div className="flex items-center justify-between gap-2">
                        <Input value={m.title} onChange={(e) => updateMilestone(idx, { title: e.target.value })} className="bg-white border-gray-200" />
                        <Button variant="ghost" size="icon" onClick={() => updateDraft("milestones", draft.milestones.filter((_, i) => i !== idx))}><Trash2 className="w-4 h-4 text-gray-400 hover:text-red-500" /></Button>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1"><Label className="text-[11px] text-gray-400">比例 (%)</Label><Input type="number" value={m.percentage} onChange={(e) => updateMilestone(idx, { percentage: clampInt(Number(e.target.value), 0, 100) })} className="bg-white" /></div>
                        <div className="space-y-1"><Label className="text-[11px] text-gray-400">預計天數</Label><Input type="number" value={m.estimated_days} onChange={(e) => updateMilestone(idx, { estimated_days: clampInt(Number(e.target.value), 1, 365) })} className="bg-white" /></div>
                      </div>
                    </div>
                  ))}
                  <div className="flex justify-between items-center text-sm">
                    <span className="font-medium text-gray-500">比例總和：<span className={totalMilestonePercentage === 100 ? "text-green-600 font-bold" : "text-red-600 font-bold"}>{totalMilestonePercentage}%</span></span>
                    <p className="text-[11px] text-gray-400 italic">必須等於 100% 才能發布</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* 右側：發布預覽 */}
            <Card className="bg-gray-50/30 border-gray-200 sticky top-4 h-fit shadow-md">
              <CardHeader className="pb-4 border-b border-gray-100 bg-white/50 rounded-t-xl"><CardTitle className="text-lg font-bold text-gray-800">發布預覽</CardTitle></CardHeader>
              <CardContent className="p-6 space-y-8">
                {/* 預算與標題 */}
                <div className="space-y-3">
                  <Label className="text-xs text-gray-400 uppercase tracking-widest font-bold">預算與報價</Label>
                  <div className="flex items-center gap-3">
                    <p className="text-2xl font-black text-blue-600">
                      {draft.budget_min && draft.budget_max ? `NT$ ${draft.budget_min.toLocaleString()} ~ ${draft.budget_max.toLocaleString()}` : "面議"}
                    </p>
                    {draft.is_open_bidding && <Badge className="bg-blue-600 text-white border-none px-2 py-0.5 text-[10px] font-bold">開放報價</Badge>}
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 leading-tight">{draft.title}</h3>
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <Label className="text-xs text-gray-400 uppercase tracking-widest font-bold">截止日期</Label>
                    <p className="text-base font-bold text-gray-800 mt-1">{draft.deadline}</p>
                  </div>
                  <div>
                    <Label className="text-xs text-gray-400 uppercase tracking-widest font-bold">需求技能</Label>
                    <div className="flex flex-wrap gap-1.5 mt-2">{draft.skills.map(s => <Badge key={s} variant="secondary" className="bg-white border-gray-200 text-gray-600 px-2 py-0.5 text-xs font-medium">{s}</Badge>)}</div>
                  </div>
                </div>

                {/* 案件描述預覽 */}
                <div className="space-y-3">
                  <Label className="text-xs text-gray-400 uppercase tracking-widest font-bold">案件詳細描述</Label>
                  <div className="mt-1 text-base text-gray-800 bg-white p-5 rounded-xl border border-gray-200 min-h-[250px] max-h-[800px] overflow-y-auto whitespace-pre-wrap leading-relaxed shadow-inner">
                    {draft.description || <span className="text-gray-300 italic">尚未輸入描述內容...</span>}
                  </div>
                </div>

                {/* 里程碑預覽 */}
                <div className="space-y-4">
                  <Label className="text-xs text-gray-400 uppercase tracking-widest font-bold">里程碑規劃</Label>
                  <div className="space-y-3 bg-white/50 p-4 rounded-xl border border-gray-100">
                    {draft.milestones.map((m, i) => (
                      <div key={i} className="flex justify-between items-center border-b border-gray-100 last:border-0 pb-3 last:pb-0">
                        <span className="font-bold text-gray-700 text-sm">{m.title}</span>
                        <div className="text-right">
                          <span className="text-blue-600 font-bold text-sm block">{m.percentage}%</span>
                          <span className="text-gray-400 text-[11px] font-mono">{m.estimated_days} 天</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-4">
                  {/* --- 修改：串接 handlePublish 並根據狀態禁用 --- */}
                  <Button 
                    onClick={handlePublish} 
                    disabled={!canPublish || isSubmitting} 
                    className="w-full h-16 text-xl font-black shadow-xl bg-blue-600 hover:bg-blue-700 transition-all hover:scale-[1.02] active:scale-95 rounded-xl"
                  >
                    {isSubmitting ? "發布中..." : "確認發布此案件"}
                  </Button>
                  {!canPublish && !isSubmitting && <p className="text-center text-xs text-red-500 font-bold mt-3 animate-pulse">※ 請先修正左側紅字提示部分</p>}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}