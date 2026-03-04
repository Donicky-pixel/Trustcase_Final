import { useState, useEffect } from "react";
import { useParams, Link, useSearchParams, useLocation } from "react-router-dom";
import { ProjectsLayout } from "@/components/projects/ProjectsLayout";
import { ProjectStatusBadge } from "@/components/projects/ProjectStatusBadge";
import { MilestoneCard } from "@/components/projects/MilestoneCard";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  ArrowLeft,
  Heart,
  Share2,
  Clock,
  DollarSign,
  Calendar,
  Users,
  CheckCircle,
  MessageSquare,
  Shield,
  Star,
  Check,
  X,
  Sparkles,
  Trophy
} from "lucide-react";
import { format } from "date-fns";
import { zhTW } from "date-fns/locale";
import { cn } from "@/lib/utils";
import type { Project, Milestone, AcceptanceCriteria, ProjectQA } from "@/types/projects";
import { projectTypeLabels, projectCategoryLabels, difficultyLabels } from "@/types/projects";
import { useToast } from "@/hooks/use-toast";

// ============ 完整還原最原始的豐富 Mock Data ============
const mockProject: Project = {
  id: "1",
  title: "電商後台管理系統開發",
  description: `## 專案描述

我們需要開發一個完整的電商後台管理系統，主要功能包含：

### 核心功能
- 商品管理：商品上架、下架、編輯、分類管理
- 訂單管理：訂單列表、訂單詳情、訂單狀態更新
- 會員管理：會員列表、會員資料、消費紀錄
- 報表分析：銷售報表、流量分析、商品排行

### 技術需求
- 前端使用 React + TypeScript
- 後端使用 Node.js + Express
- 資料庫使用 PostgreSQL
- 需要支援多語系 (中文、英文)
- 需要完整的權限控管機制

### 其他要求
- 需要有良好的程式碼品質與文件
- 需要配合專案進度定期回報
- 可接受遠端協作`,
  category: "web_development",
  project_type: "team",
  status: "matching",
  client_id: "client-1",
  budget_min: 80000,
  budget_max: 120000,
  budget_range: "range_30k_100k",
  duration_weeks: 6,
  deadline_at: "2026-03-15",
  skills: ["React", "Node.js", "PostgreSQL", "TypeScript"],
  is_anonymous: false,
  is_ai_generated: true, // ✅ 加入 AI 生成標記
  difficulty: "hard",
  created_at: "2026-01-28T10:00:00Z",
  updated_at: "2026-01-28T10:00:00Z",
  client: { display_name: "TechCorp", avatar_url: null },
  bid_count: 5,
  is_favorited: false,
};

const mockMilestones: Milestone[] = [
  {
    id: "m1",
    project_id: "1",
    title: "M1: 需求確認",
    description: "確認所有功能需求與技術規格",
    percentage: 10,
    amount: 10000,
    estimated_days: 5,
    order_index: 0,
    status: "pending",
    deadline_at: null,
    delivered_at: null,
    approved_at: null,
    paid_at: null,
    created_at: "2026-01-28T10:00:00Z",
    updated_at: "2026-01-28T10:00:00Z",
  },
  {
    id: "m2",
    project_id: "1",
    title: "M2: UI/UX 設計",
    description: "完成所有頁面的 UI 設計稿",
    percentage: 20,
    amount: 20000,
    estimated_days: 10,
    order_index: 1,
    status: "pending",
    deadline_at: null,
    delivered_at: null,
    approved_at: null,
    paid_at: null,
    created_at: "2026-01-28T10:00:00Z",
    updated_at: "2026-01-28T10:00:00Z",
  },
];

const mockCriteria: AcceptanceCriteria[] = [
  { id: "c1", project_id: "1", description: "使用者可透過後台新增、編輯、刪除商品", is_ai_generated: true, order_index: 0, created_at: "" },
  { id: "c2", project_id: "1", description: "使用者可查看訂單列表，並更新訂單狀態", is_ai_generated: true, order_index: 1, created_at: "" },
  { id: "c3", project_id: "1", description: "系統支援商品庫存管理，庫存不足時自動提醒", is_ai_generated: true, order_index: 2, created_at: "" },
  { id: "c4", project_id: "1", description: "支援匯出訂單報表為 CSV 格式", is_ai_generated: true, order_index: 3, created_at: "" },
  { id: "c5", project_id: "1", description: "RWD 適配，支援桌機與平板瀏覽", is_ai_generated: true, order_index: 4, created_at: "" },
];

const mockQA: ProjectQA[] = [
  {
    id: "q1",
    project_id: "1",
    asked_by: "user-1",
    question: "請問這個專案是否需要支援行動版？",
    answer: "需要支援平板，但手機版暫時不需要。後台系統主要在桌機上使用。",
    answered_by: "client-1",
    answered_at: "2026-01-29T10:00:00Z",
    created_at: "2026-01-29T08:00:00Z",
  },
];

export default function ProjectDetail() {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const { toast } = useToast();
  const [project, setProject] = useState<Project | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isFavorited, setIsFavorited] = useState(false);
  
  // Decision State
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [decisionType, setDecisionType] = useState<"accept" | "reject" | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Determine back link
  const fromParam = searchParams.get("from") || location.state?.from;
  const backLink = fromParam === "mine" ? "/projects/mine" : "/projects/browse";
  const backLabel = fromParam === "mine" ? "返回我的案件" : "返回案件大廳";

  useEffect(() => {
    const timer = setTimeout(() => {
      setProject(mockProject);
      setIsFavorited(mockProject.is_favorited || false);
      setIsLoading(false);
      document.title = `${mockProject.title} - TrustCase`;
    }, 500);
    return () => clearTimeout(timer);
  }, [id]);

  const handleFavorite = () => {
    setIsFavorited(!isFavorited);
    toast({ title: isFavorited ? "已取消收藏" : "已加入收藏" });
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast({ title: "已複製連結" });
    } catch {
      toast({ title: "複製失敗", variant: "destructive" });
    }
  };

  const openDecisionModal = (type: "accept" | "reject") => {
    setDecisionType(type);
    setShowConfirmModal(true);
  };

  const handleConfirmDecision = async () => {
    setIsSubmitting(true);
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setIsSubmitting(false);
    setShowConfirmModal(false);
    
    if (decisionType === "accept") {
      toast({ title: "已接受案件！請開始與案主對接" });
    } else {
      toast({ title: "已拒絕該案件邀請", variant: "destructive" });
    }
  };

  if (isLoading) {
    return (
      <ProjectsLayout>
        <div className="space-y-6">
          <Skeleton className="h-8 w-64" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-4">
              <Skeleton className="h-48 w-full" />
              <Skeleton className="h-32 w-full" />
            </div>
            <div className="space-y-4">
              <Skeleton className="h-48 w-full" />
              <Skeleton className="h-32 w-full" />
            </div>
          </div>
        </div>
      </ProjectsLayout>
    );
  }

  if (!project) return null;

  return (
    <ProjectsLayout>
      <div className="mb-4">
        <Button variant="ghost" size="sm" asChild className="gap-1 text-gray-500 hover:text-gray-900 -ml-2">
          <Link to={backLink}>
            <ArrowLeft className="w-4 h-4" />
            {backLabel}
          </Link>
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* ================= 主內容區 ================= */}
        <div className="lg:col-span-2 space-y-6">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <ProjectStatusBadge status={project.status} />
              {project.project_type === "team" && (
                <Badge variant="secondary" className="bg-purple-100 text-purple-700">
                  <Users className="w-3 h-3 mr-1" />
                  {projectTypeLabels[project.project_type]}
                </Badge>
              )}
              <Badge variant="outline">{projectCategoryLabels[project.category]}</Badge>
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">{project.title}</h1>
            <p className="text-sm text-gray-500">
              發布於 {format(new Date(project.created_at), "yyyy 年 MM 月 dd 日", { locale: zhTW })}
            </p>
          </div>

          <Separator />

          <div className="prose prose-gray max-w-none whitespace-pre-wrap text-gray-700">
            {project.description}
          </div>

          <Separator />

          {/* ✅ 完美排版的技能需求區塊 */}
          <Card className="border-indigo-100 bg-indigo-50/20 shadow-none overflow-hidden">
            {/* 深藍色標題列，左右對齊 */}
            <div className="bg-indigo-600 px-5 py-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Trophy className="w-4 h-4 text-white" />
                <span className="text-sm font-bold text-white">技能需求</span>
              </div>
              
              {/* AI 標籤移到標題列右側 */}
              {project.is_ai_generated && (
                <div className="flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-200 animate-pulse" />
                  <span className="text-[11px] font-medium text-indigo-50">由 AI 推薦技能</span>
                </div>
              )}
            </div>
            
            {/* 內容區只有純技能標籤 */}
            <CardContent className="p-5">
              <div className="flex flex-wrap items-center gap-2">
                {project.skills?.map((skill) => (
                  <Badge key={skill} variant="secondary" className="bg-white border-indigo-100 text-indigo-700 hover:bg-indigo-50 px-3 py-1 font-semibold">
                    {skill}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* 交付標準 */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-primary-600" />
                交付標準
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {mockCriteria.map((c) => (
                <div key={c.id} className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-gray-300 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">{c.description}</span>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* 里程碑 */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">里程碑規劃</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {mockMilestones.map((m) => (
                <MilestoneCard key={m.id} milestone={m} />
              ))}
            </CardContent>
          </Card>

          {/* Q&A */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-primary-600" />
                Q&A 問答區
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {mockQA.map((qa) => (
                  <div key={qa.id} className="border-b border-border pb-4 last:border-0">
                    <p className="font-medium text-gray-900 mb-2">Q: {qa.question}</p>
                    {qa.answer && (
                      <p className="text-gray-600 pl-4 border-l-2 border-primary-200">A: {qa.answer}</p>
                    )}
                  </div>
                ))}
              </div>
              <Button variant="outline" className="mt-4 w-full">提出問題</Button>
            </CardContent>
          </Card>
        </div>

        {/* ================= 側邊欄區 (完全還原) ================= */}
        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle className="text-lg">案主資訊</CardTitle></CardHeader>
            <CardContent>
              <div className="flex items-center gap-3 mb-4">
                <Avatar className="h-12 w-12">
                  <AvatarFallback className="bg-primary-100 text-primary-600">T</AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-medium text-gray-900">{project.client?.display_name}</p>
                  <div className="flex items-center gap-1 text-xs text-gray-500">
                    <Shield className="w-3 h-3 text-green-500" /> 已驗證
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div><p className="text-gray-500">發案數</p><p className="font-medium">12 件</p></div>
                <div><p className="text-gray-500">成功率</p><p className="font-medium">95%</p></div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-lg">預算與工期</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <DollarSign className="w-5 h-5 text-primary-600" />
                <div>
                  <p className="text-sm text-gray-500">預算範圍</p>
                  <p className="font-semibold text-gray-900">NT$ {project.budget_min?.toLocaleString()} - {project.budget_max?.toLocaleString()}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Clock className="w-5 h-5 text-primary-600" />
                <div><p className="text-sm text-gray-500">預計工期</p><p className="font-semibold text-gray-900">{project.duration_weeks} 週</p></div>
              </div>
              <div className="flex items-center gap-3">
                <Star className="w-5 h-5 text-primary-600" />
                <div><p className="text-sm text-gray-500">專案難度</p><p className="font-semibold text-gray-900">{difficultyLabels[project.difficulty || "medium"]}</p></div>
              </div>
            </CardContent>
          </Card>

          {/* 接受/拒絕 等按鈕全部回歸 */}
          <div className="space-y-3">
            <div className="flex gap-3">
              <Button 
                className="flex-1 bg-green-600 hover:bg-green-700" 
                size="lg" 
                onClick={() => openDecisionModal("accept")}
              >
                <Check className="w-4 h-4 mr-2" />
                接受
              </Button>
              <Button 
                variant="outline" 
                className="flex-1 border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700" 
                size="lg" 
                onClick={() => openDecisionModal("reject")}
              >
                <X className="w-4 h-4 mr-2" />
                拒絕
              </Button>
            </div>
            
            <div className="flex gap-2">
              <Button variant="outline" className="flex-1" onClick={handleFavorite}>
                <Heart className={cn("w-4 h-4 mr-2", isFavorited ? "fill-red-500 text-red-500" : "")} />
                收藏
              </Button>
              <Button variant="outline" className="flex-1" onClick={handleShare}>
                <Share2 className="w-4 h-4 mr-2" />
                分享
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* 決策彈窗 */}
      <Dialog open={showConfirmModal} onOpenChange={setShowConfirmModal}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{decisionType === "accept" ? "確認接受案件" : "確認拒絕案件"}</DialogTitle>
            <DialogDescription>
              {decisionType === "accept" 
                ? "點擊確認後，系統將通知案主您已接受此邀請，並可開始進行後續協作。"
                : "確定要拒絕此案件嗎？此操作將無法撤回。"}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-4">
            <Button variant="outline" onClick={() => setShowConfirmModal(false)}>
              取消
            </Button>
            <Button 
              variant={decisionType === "accept" ? "default" : "destructive"}
              onClick={handleConfirmDecision} 
              disabled={isSubmitting}
            >
              {isSubmitting ? "處理中..." : "確定"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </ProjectsLayout>
  );
}