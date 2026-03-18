import { useEffect, useMemo, useState } from "react";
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
  Sparkles, ArrowLeft, CheckCircle, Plus, Trash2, Loader2, X, CheckSquare,
} from "lucide-react";

import { useSpecGenerate, useIntake } from "@/hooks/useSpecs";
import { postProject } from "@/hooks/useProjects";
import api from "@/lib/axios";

type MilestoneDraft = {
  title: string;
  percentage: number;
  estimated_days: number;
  deliverables: string[];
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
  spec_id?: string;
};

function clampInt(n: number, min: number, max: number) {
  if (Number.isNaN(n)) return min;
  return Math.max(min, Math.min(max, Math.trunc(n)));
}

export default function CreateAI() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { generate: generateSpec, loading: specLoading } = useSpecGenerate();
  const { analyze: analyzeIntake, loading: intakeLoading } = useIntake();
  const { directPublish, loading: publishLoading } = postProject();

  const [skillSuggestions, setSkillSuggestions] = useState<string[]>([]);
  const [goal, setGoal] = useState("");
  const [scope, setScope] = useState("");

  useEffect(() => {
    const fetchSkills = async () => {
      try {
        const resp = await api.get("/skills", { params: { category: "language,framework" } });
        const names = (resp.data || []).map((s: any) => s.name as string);
        setSkillSuggestions(names);
      } catch {
        setSkillSuggestions(["React", "Node.js", "Python", "PostgreSQL"]);
      }
    };
    fetchSkills();
  }, []);
  const [stage, setStage] = useState<"input" | "review">("input");
  const [draft, setDraft] = useState<ProjectDraft | null>(null);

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

  const aiLoading = intakeLoading || specLoading;

  // ── 呼叫後端 AI 生成規格 ──────────────────────────────────
  // 正確流程：
  //   Step 1: POST /ai/intake → AI 補齊完整專案規格（project_name, description, budget, milestones）
  //   Step 2: POST /ai/generate-spec → 用 intake 的 description 生成 User Stories
  //   Step 3: 合併兩者結果填入表單
  const generate = async () => {
    if (!goal.trim()) {
      toast({ title: "請先填寫專案目標", variant: "destructive" });
      return;
    }

    try {
      const userInput = scope.trim()
        ? `${goal.trim()}。${scope.trim()}`
        : goal.trim();

      // Step 1: 呼叫 intake — AI 補齊完整專案規格
      const intake = await analyzeIntake(userInput);

      // Step 2: 呼叫 spec generate — 用 intake 展開的 description 生成 User Stories
      const specData = await generateSpec({
        description: intake.description,
        budget_range: intake.budget_range,
        tech_stack: intake.required_skills?.slice(0, 5),
        intake_result: intake,
      });

      const specJson = specData.spec_json || {};
      const stories = specJson.user_stories || [];

      // Step 3a: 從 spec user_stories 組裝【交付標準】文字，附加到 description
      let acceptanceCriteriaText = "";
      if (stories.length > 0) {
        const lines = stories.map((s: any) => {
          const id = s.id || "US-???";
          const title = s.title || "未命名";
          const acList = (s.acceptance_criteria || [])
            .map((ac: string) => {
              // 取 Scenario 第一行作為摘要
              const scenarioMatch = ac.match(/Scenario:\s*(.+?)(?:\n|\\n|$)/);
              const label = scenarioMatch ? scenarioMatch[1].trim() : ac.slice(0, 40);
              return `  ✓ ${label}`;
            })
            .join("\n");
          return `- ${id} ${title}：\n${acList}`;
        });
        acceptanceCriteriaText = `\n\n【交付標準】\n${lines.join("\n")}`;
      }

      // Step 3b: 用 intake 的 suggested_milestones 建立里程碑（優先使用 intake）
      const intakeMilestones = intake.suggested_milestones || [];
      const milestones: MilestoneDraft[] = intakeMilestones.length > 0
        ? intakeMilestones.map((m: any) => ({
            title: m.title || "未命名階段",
            percentage: m.percentage || 0,
            estimated_days: Math.ceil((m.percentage / 100) * 60),
            deliverables: Array.isArray(m.deliverables) ? m.deliverables : [],
          }))
        : stories.length > 0
          ? stories.map((s: any, i: number) => {
              const totalHours = specJson.total_estimated_hours || 80;
              return {
                title: s.title || `階段 ${i + 1}`,
                percentage: Math.round((s.estimated_hours / totalHours) * 100),
                estimated_days: Math.ceil(s.estimated_hours / 8) * 2,
                deliverables: [] as string[],
              };
            })
          : [
              { title: "M1：需求確認", percentage: 15, estimated_days: 5, deliverables: ["需求文件", "UI 原型"] },
              { title: "M2：開發", percentage: 65, estimated_days: 14, deliverables: ["核心功能", "API 文件"] },
              { title: "M3：測試上線", percentage: 20, estimated_days: 7, deliverables: ["測試報告", "部署上線"] },
            ];

      // 修正百分比總和為 100
      const total = milestones.reduce((s: number, m: MilestoneDraft) => s + m.percentage, 0);
      if (total !== 100 && milestones.length > 0) {
        milestones[milestones.length - 1].percentage += 100 - total;
      }

      const dt = new Date();
      dt.setDate(dt.getDate() + 30);

      // 技能：優先用 intake.required_skills，fallback 到 spec.tech_recommendations
      const skills = intake.required_skills?.slice(0, 8)
        || (specJson.tech_recommendations || [])
            .slice(0, 5)
            .map((t: any) => typeof t === "string" ? t : t.technology)
            .filter(Boolean)
        || ["React", "Node.js", "PostgreSQL"];

      // 把 intake 技能合併進 skillSuggestions，確保 Badge 會出現並高亮
      setSkillSuggestions((prev) => {
        const merged = [...prev];
        for (const s of skills) {
          if (!merged.includes(s)) merged.push(s);
        }
        return merged;
      });

      setDraft({
        title: intake.project_name || (goal.length <= 18 ? goal : goal.slice(0, 18) + "…"),
        description: intake.description + acceptanceCriteriaText,
        budget_min: intake.budget_range?.min ?? 45000,
        budget_max: intake.budget_range?.max ?? 70000,
        is_open_bidding: false,
        deadline: dt.toISOString().slice(0, 10),
        skills,
        milestones,
        spec_id: specData.spec_id || specData.id,
      });

      setStage("review");
      toast({ title: "AI 草稿已生成" });
    } catch (err: any) {
      toast({
        title: "AI 生成失敗",
        description: err.response?.data?.error?.message || err.message,
        variant: "destructive",
      });
    }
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

  // ── 發布案件 → 呼叫後端 ───────────────────────────────────
  const handlePublish = async () => {
    if (!draft) return;
    try {
      const budgetMax = draft.budget_max || draft.budget_min || 0;
      await directPublish({
        title: draft.title,
        description: draft.description,
        budget_min: draft.budget_min,
        budget_max: draft.budget_max,
        estimated_end_date: draft.deadline,
        project_type: "web_development",
        skills: draft.skills,
        milestones: draft.milestones.map((m) => ({
          title: m.title,
          percentage: m.percentage,
          amount: Math.round(budgetMax * (m.percentage / 100)),
          estimated_days: m.estimated_days,
          deliverables: (m.deliverables || []).filter((d) => d.trim()),
        })),
      });
      toast({ title: "案件發布成功！" });
      navigate("/projects/mine");
    } catch (err: any) {
      toast({
        title: "發布失敗",
        description: err.response?.data?.detail || err.message,
        variant: "destructive",
      });
    }
  };

  // ── ML 定價預測 ──────────────────────────────────────────
  const [mlPrediction, setMlPrediction] = useState<{
    predicted_price_usd: number;
    price_bucket: string;
    features_detected: { subtypes: string[]; [key: string]: any };
  } | null>(null);

  useEffect(() => {
    if (!draft) { setMlPrediction(null); return; }
    const title = (draft.title || "").trim();
    const desc = (draft.description || "").trim();
    if (!title || desc.length < 20) { setMlPrediction(null); return; }
    let cancelled = false;
    api
      .post("/predict", {
        title,
        description: desc,
        skills: draft.skills || [],
        currency: "USD",
      })
      .then((res) => { if (!cancelled) setMlPrediction(res.data); })
      .catch(() => { if (!cancelled) setMlPrediction(null); });
    return () => { cancelled = true; };
  }, [draft?.title, draft?.description, draft?.skills]);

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
              <Button onClick={generate} className="w-full" disabled={aiLoading}>
                {aiLoading ? (
                  <><Loader2 className="w-4 h-4 mr-2 animate-spin" />{intakeLoading ? "AI 分析需求中..." : "AI 生成規格書中..."}</>
                ) : (
                  "生成草稿"
                )}
              </Button>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="flex items-center justify-center h-64 text-gray-400">
              {aiLoading ? (
                <div className="text-center space-y-3">
                  <Loader2 className="w-8 h-8 animate-spin mx-auto text-primary-600" />
                  <p>{intakeLoading ? "AI 正在分析並補齊專案規格..." : "AI 正在生成 User Stories 規格書..."}</p>
                </div>
              ) : (
                "尚未生成草稿"
              )}
            </CardContent>
          </Card>
        </div>
      ) : draft && (
        <div className="space-y-6">
          <div className="flex justify-between items-center bg-green-50/50 p-4 rounded-lg border border-green-100">
            <div className="flex items-center gap-2 text-sm text-green-700 font-medium">
              <CheckCircle className="w-5 h-5" /> 草稿已生成：您可以直接調整細節
              {draft.spec_id && <Badge variant="secondary" className="ml-2">Spec ID: {draft.spec_id.slice(0, 12)}...</Badge>}
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setStage("input")} disabled={publishLoading}>重新生成</Button>
              <Button onClick={handlePublish} disabled={!canPublish || publishLoading} className="bg-blue-600 hover:bg-blue-700">
                {publishLoading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                發布案件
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
                      <p className="text-xs text-blue-600">允許接案者根據專業評估提出報價</p>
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
                    {skillSuggestions.map((s) => (
                      <Badge key={s} variant={draft.skills.includes(s) ? "default" : "outline"} className="cursor-pointer py-1.5 px-3" onClick={() => toggleSkill(s)}>{s}</Badge>
                    ))}
                  </div>
                </div>

                <div className="space-y-4 pt-2">
                  <div className="flex items-center justify-between">
                    <Label className="font-bold text-gray-700">里程碑規劃 *</Label>
                    <Button variant="outline" size="sm" onClick={() => updateDraft("milestones", [...draft.milestones, { title: "新階段", percentage: 0, estimated_days: 7, deliverables: [] }])}><Plus className="w-4 h-4 mr-1" />新增</Button>
                  </div>
                  {draft.milestones.map((m, idx) => (
                    <div key={idx} className="p-4 rounded-lg bg-gray-50 space-y-3 border border-gray-100">
                      <div className="flex items-center justify-between gap-2">
                        <Input value={m.title} onChange={(e) => updateMilestone(idx, { title: e.target.value })} className="bg-white" />
                        <Button variant="ghost" size="icon" onClick={() => updateDraft("milestones", draft.milestones.filter((_, i) => i !== idx))}><Trash2 className="w-4 h-4 text-gray-400 hover:text-red-500" /></Button>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1"><Label className="text-[11px] text-gray-400">比例 (%)</Label><Input type="number" value={m.percentage} onChange={(e) => updateMilestone(idx, { percentage: clampInt(Number(e.target.value), 0, 100) })} className="bg-white" /></div>
                        <div className="space-y-1"><Label className="text-[11px] text-gray-400">預計天數</Label><Input type="number" value={m.estimated_days} onChange={(e) => updateMilestone(idx, { estimated_days: clampInt(Number(e.target.value), 1, 365) })} className="bg-white" /></div>
                      </div>
                      {/* 交付標準 */}
                      <div className="space-y-2 pt-1">
                        <div className="flex items-center justify-between">
                          <Label className="text-[11px] text-gray-400 flex items-center gap-1"><CheckSquare className="w-3 h-3" />交付標準</Label>
                          <Button variant="ghost" size="sm" className="h-6 px-2 text-[11px]" onClick={() => {
                            const next = [...draft.milestones];
                            next[idx] = { ...next[idx], deliverables: [...(next[idx].deliverables || []), ""] };
                            updateDraft("milestones", next);
                          }}><Plus className="w-3 h-3 mr-0.5" />新增</Button>
                        </div>
                        {(m.deliverables || []).map((d, dIdx) => (
                          <div key={dIdx} className="flex items-center gap-1.5">
                            <CheckSquare className="w-3.5 h-3.5 text-green-500 shrink-0" />
                            <Input
                              value={d}
                              placeholder="輸入交付項目..."
                              className="bg-white h-7 text-sm"
                              onChange={(e) => {
                                const next = [...draft.milestones];
                                const dels = [...(next[idx].deliverables || [])];
                                dels[dIdx] = e.target.value;
                                next[idx] = { ...next[idx], deliverables: dels };
                                updateDraft("milestones", next);
                              }}
                            />
                            <Button variant="ghost" size="icon" className="h-6 w-6 shrink-0" onClick={() => {
                              const next = [...draft.milestones];
                              const dels = [...(next[idx].deliverables || [])];
                              dels.splice(dIdx, 1);
                              next[idx] = { ...next[idx], deliverables: dels };
                              updateDraft("milestones", next);
                            }}><X className="w-3 h-3 text-gray-400 hover:text-red-500" /></Button>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                  <div className="flex justify-between items-center text-sm">
                    <span className="font-medium text-gray-500">比例總和：<span className={totalMilestonePercentage === 100 ? "text-green-600 font-bold" : "text-red-600 font-bold"}>{totalMilestonePercentage}%</span></span>
                  </div>
                  {draft.milestones.length < 2 && (
                    <p className="text-xs text-red-500 font-bold animate-pulse">※ 至少需要 2 個里程碑才能發布</p>
                  )}
                  {totalMilestonePercentage !== 100 && draft.milestones.length >= 2 && (
                    <p className="text-xs text-red-500 font-bold">※ 比例總和必須等於 100%</p>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* 右側：預覽 */}
            <Card className="bg-gray-50/30 border-gray-200 sticky top-4 h-fit shadow-md">
              <CardHeader className="pb-4 border-b border-gray-100 bg-white/50 rounded-t-xl"><CardTitle className="text-lg font-bold">發布預覽</CardTitle></CardHeader>
              <CardContent className="p-6 space-y-8">
                <div className="space-y-3">
                  <Label className="text-xs text-gray-400 uppercase tracking-widest font-bold">預算</Label>
                  <p className="text-2xl font-black text-blue-600">
                    {draft.budget_min && draft.budget_max ? `NT$ ${draft.budget_min.toLocaleString()} ~ ${draft.budget_max.toLocaleString()}` : "面議"}
                  </p>
                  <h3 className="text-xl font-bold text-gray-900">{draft.title}</h3>
                  {/* ML 定價模型預測（僅平面設計專案顯示） */}
                  {mlPrediction &&
                    mlPrediction.features_detected.subtypes.length > 0 && (
                      <div className="mt-2 p-3 bg-violet-50 rounded-lg border border-violet-200">
                        <div className="flex items-center gap-2 mb-1">
                          <Sparkles className="w-3.5 h-3.5 text-violet-600" />
                          <span className="text-xs font-semibold text-violet-900">AI 定價模型預測（平面設計）</span>
                        </div>
                        <span className="text-lg font-bold text-violet-700">NT$ {mlPrediction.predicted_price_usd.toLocaleString()}</span>
                        <Badge variant="secondary" className="ml-2">{mlPrediction.price_bucket}</Badge>
                      </div>
                    )}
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
                  <Label className="text-xs text-gray-400 uppercase tracking-widest font-bold">描述</Label>
                  <div className="text-base text-gray-800 bg-white p-5 rounded-xl border max-h-[400px] overflow-y-auto whitespace-pre-wrap">
                    {draft.description}
                  </div>
                </div>

                {/* 里程碑預覽 */}
                <div className="space-y-4">
                  <Label className="text-xs text-gray-400 uppercase tracking-widest font-bold">里程碑</Label>
                  <div className="space-y-3 bg-white/50 p-4 rounded-xl border">
                    {draft.milestones.map((m, i) => (
                      <div key={i} className="border-b last:border-0 pb-3 last:pb-0 space-y-1">
                        <div className="flex justify-between items-center">
                          <span className="font-bold text-gray-700 text-sm">{m.title}</span>
                          <div className="text-right">
                            <span className="text-blue-600 font-bold text-sm">{m.percentage}%</span>
                            <span className="text-gray-400 text-[11px] ml-2">{m.estimated_days}天</span>
                          </div>
                        </div>
                        {m.deliverables?.filter(d => d.trim()).length > 0 && (
                          <div className="pl-2 space-y-0.5">
                            {m.deliverables.filter(d => d.trim()).map((d, di) => (
                              <div key={di} className="flex items-center gap-1 text-[11px] text-gray-500">
                                <CheckSquare className="w-3 h-3 text-green-400" />
                                <span>{d}</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-4">
                  <Button onClick={handlePublish} disabled={!canPublish || publishLoading} className="w-full h-16 text-xl font-black shadow-xl bg-blue-600 hover:bg-blue-700 transition-all hover:scale-[1.02] active:scale-95 rounded-xl">
                    {publishLoading ? <Loader2 className="w-5 h-5 mr-2 animate-spin" /> : null}
                    確認發布此案件
                  </Button>
                  {!canPublish && !publishLoading && (
                    <p className="text-center text-xs text-red-500 font-bold mt-3 animate-pulse">
                      {!draft.title.trim() ? "※ 請填寫案件標題" :
                       draft.description.trim().length < 30 ? "※ 案件描述至少 30 字" :
                       !draft.deadline ? "※ 請選擇截止日期" :
                       draft.skills.length === 0 ? "※ 請選擇至少一個技能" :
                       draft.milestones.length < 2 ? "※ 至少需要 2 個里程碑" :
                       totalMilestonePercentage !== 100 ? `※ 里程碑比例總和需為 100%（目前 ${totalMilestonePercentage}%）` :
                       "※ 請先修正左側紅字提示部分"}
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
