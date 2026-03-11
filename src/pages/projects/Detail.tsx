<<<<<<< HEAD
// src/pages/projects/Detail.tsx
=======
// 這頁是 deail_2 版本
>>>>>>> origin/trustcase_dev_v2
import { useState, useEffect } from "react";
import { useParams, Link, useSearchParams, useLocation } from "react-router-dom";
import { ProjectsLayout } from "@/components/projects/ProjectsLayout";
import { ProjectStatusBadge } from "@/components/projects/ProjectStatusBadge";
<<<<<<< HEAD
=======
import { MilestoneCard } from "@/components/projects/MilestoneCard";
>>>>>>> origin/trustcase_dev_v2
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  ArrowLeft,
  Heart,
  Share2,
  Clock,
  DollarSign,
  Calendar,
  Users,
  CheckCircle,
<<<<<<< HEAD
  Shield,
  Briefcase,
  TrendingUp,
=======
  MessageSquare,
  Shield,
  Star,
>>>>>>> origin/trustcase_dev_v2
} from "lucide-react";
import { format } from "date-fns";
import { zhTW } from "date-fns/locale";
import { cn } from "@/lib/utils";
<<<<<<< HEAD
import { projectTypeLabels, projectCategoryLabels } from "@/types/projects";
import { useToast } from "@/hooks/use-toast";
import { useAuth as useClerkAuth } from "@clerk/clerk-react";

// API hooks
import { useProjectDetail } from "@/hooks/useProjects";
import {
  submitQuoteAPI,
  getMyQuoteAPI,
  withdrawQuoteAPI,
  getProjectQuotesAPI,
} from "@/api/quotes.api";

// ─── 投標狀態標籤 ───────────────────────────────────────────────
const quoteStatusLabels: Record<string, { label: string; className: string }> = {
  pending: { label: "待審核", className: "bg-yellow-100 text-yellow-700" },
  submitted: { label: "已提交", className: "bg-blue-100 text-blue-700" },
  viewed: { label: "已讀取", className: "bg-purple-100 text-purple-700" },
  shortlisted: { label: "入選", className: "bg-green-100 text-green-700" },
  accepted: { label: "已接受", className: "bg-emerald-100 text-emerald-700" },
  rejected: { label: "已拒絕", className: "bg-red-100 text-red-700" },
  withdrawn: { label: "已撤回", className: "bg-gray-100 text-gray-500" },
};

// ─── 投標者卡片 ─────────────────────────────────────────────────
function BidderCard({ quote }: { quote: any }) {
  const displayName = quote.freelancer?.display_name || "匿名接案者";
  const initial = displayName[0]?.toUpperCase() || "?";
  const statusInfo = quoteStatusLabels[quote.status] || { label: quote.status, className: "bg-gray-100 text-gray-600" };
  const submittedAt = quote.submitted_at
    ? format(new Date(quote.submitted_at), "yyyy-MM-dd HH:mm", { locale: zhTW })
    : "—";

  return (
    <div className="flex items-start gap-4 p-4 rounded-lg border border-border bg-white hover:shadow-sm transition-shadow">
      <Avatar className="h-10 w-10 flex-shrink-0">
        <AvatarImage src={quote.freelancer?.avatar_url} />
        <AvatarFallback className="bg-primary-100 text-primary-600 font-semibold">
          {initial}
        </AvatarFallback>
      </Avatar>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <p className="font-medium text-gray-900 truncate">{displayName}</p>
          <span className={cn("text-xs px-2 py-0.5 rounded-full font-medium", statusInfo.className)}>
            {statusInfo.label}
          </span>
        </div>
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-gray-600 mb-2">
          {quote.full_project_amount != null && (
            <span className="flex items-center gap-1">
              <DollarSign className="w-3.5 h-3.5 text-primary-500" />
              NT$ {quote.full_project_amount.toLocaleString()}
            </span>
          )}
          {quote.full_project_duration_days != null && (
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-primary-500" />
              {quote.full_project_duration_days} 天
            </span>
          )}
          <span className="text-xs text-gray-400">投標於 {submittedAt}</span>
        </div>
        {quote.cover_letter && (
          <p className="text-sm text-gray-500 line-clamp-2">{quote.cover_letter}</p>
        )}
      </div>
    </div>
  );
}

// ─── 主頁面元件 ─────────────────────────────────────────────────
=======
import type { Milestone, AcceptanceCriteria, ProjectQA } from "@/types/projects";
import { projectTypeLabels, projectCategoryLabels, difficultyLabels } from "@/types/projects";
import { useToast } from "@/hooks/use-toast";

// 1. 導入串接 API 的 Hook
import { useProjectDetail } from "@/hooks/useProjects";

// --- 保留原有的假資料 (用於下方區塊呈現) ---
const mockMilestones: Milestone[] = [
  { id: "m1", project_id: "1", title: "M1: 需求確認", description: "確認所有功能需求與技術規格", percentage: 10, amount: 10000, estimated_days: 5, order_index: 0, status: "pending", deadline_at: null, delivered_at: null, approved_at: null, paid_at: null, created_at: "2026-01-28T10:00:00Z", updated_at: "2026-01-28T10:00:00Z" },
  { id: "m2", project_id: "1", title: "M2: UI/UX 設計", description: "完成所有頁面的 UI 設計稿", percentage: 20, amount: 20000, estimated_days: 10, order_index: 1, status: "pending", deadline_at: null, delivered_at: null, approved_at: null, paid_at: null, created_at: "2026-01-28T10:00:00Z", updated_at: "2026-01-28T10:00:00Z" },
  { id: "m3", project_id: "1", title: "M3: 前端開發", description: "完成所有前端頁面開發", percentage: 25, amount: 25000, estimated_days: 14, order_index: 2, status: "pending", deadline_at: null, delivered_at: null, approved_at: null, paid_at: null, created_at: "2026-01-28T10:00:00Z", updated_at: "2026-01-28T10:00:00Z" },
  { id: "m4", project_id: "1", title: "M4: 後端開發", description: "完成所有 API 開發與資料庫設計", percentage: 30, amount: 30000, estimated_days: 14, order_index: 3, status: "pending", deadline_at: null, delivered_at: null, approved_at: null, paid_at: null, created_at: "2026-01-28T10:00:00Z", updated_at: "2026-01-28T10:00:00Z" },
  { id: "m5", project_id: "1", title: "M5: 測試與上線", description: "完成整合測試與部署上線", percentage: 15, amount: 15000, estimated_days: 7, order_index: 4, status: "pending", deadline_at: null, delivered_at: null, approved_at: null, paid_at: null, created_at: "2026-01-28T10:00:00Z", updated_at: "2026-01-28T10:00:00Z" },
];

const mockCriteria: AcceptanceCriteria[] = [
  { id: "c1", project_id: "1", description: "使用者可透過後台新增、編輯、刪除商品", is_ai_generated: true, order_index: 0, created_at: "" },
  { id: "c2", project_id: "1", description: "使用者可查看訂單列表，並更新訂單狀態", is_ai_generated: true, order_index: 1, created_at: "" },
  { id: "c3", project_id: "1", description: "系統支援商品庫存管理，庫存不足時自動提醒", is_ai_generated: true, order_index: 2, created_at: "" },
  { id: "c4", project_id: "1", description: "支援匯出訂單報表為 CSV 格式", is_ai_generated: true, order_index: 3, created_at: "" },
  { id: "c5", project_id: "1", description: "RWD 適配，支援桌機與平板瀏覽", is_ai_generated: true, order_index: 4, created_at: "" },
];

const mockQA: ProjectQA[] = [
  { id: "q1", project_id: "1", asked_by: "user-1", question: "請問這個專案是否需要支援行動版？", answer: "需要支援平板，但手機版暫時不需要。後台系統主要在桌機上使用。", answered_by: "client-1", answered_at: "2026-01-29T10:00:00Z", created_at: "2026-01-29T08:00:00Z" },
];

>>>>>>> origin/trustcase_dev_v2
export default function ProjectDetail() {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const { toast } = useToast();
<<<<<<< HEAD
  const { getToken } = useClerkAuth();

  // 真實專案資料
=======

  // 2. 使用 Hook 取得真實資料 (圖 1 紅框處)
>>>>>>> origin/trustcase_dev_v2
  const { project, loading: isLoading, error } = useProjectDetail(id);

  const [isFavorited, setIsFavorited] = useState(false);
  const [showBidModal, setShowBidModal] = useState(false);

<<<<<<< HEAD
  // 投標清單（案主用）
  const [quotes, setQuotes] = useState<any[]>([]);
  const [quotesLoading, setQuotesLoading] = useState(false);

  // 我的投標狀態（接案者用）
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [currentQuoteId, setCurrentQuoteId] = useState<string | null>(null);

  // 投標表單
  const [bidAmount, setBidAmount] = useState("");
  const [bidDuration, setBidDuration] = useState("");
  const [bidSummary, setBidSummary] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 當切換到不同專案時，重設所有本地狀態
  useEffect(() => {
    setIsFavorited(false);
    setShowBidModal(false);
    setQuotes([]);
    setQuotesLoading(false);
    setHasSubmitted(false);
    setCurrentQuoteId(null);
    setBidAmount("");
    setBidDuration("");
    setBidSummary("");
    setIsSubmitting(false);
  }, [id]);

=======
>>>>>>> origin/trustcase_dev_v2
  useEffect(() => {
    if (project) {
      document.title = `${project.title} - TrustCase`;
      setIsFavorited(project.is_favorited || false);
    }
  }, [project]);

<<<<<<< HEAD
  // 當專案狀態為 matching 或 published，以案主身分拉取投標清單
  useEffect(() => {
    if (!project?.id) return;
    const showBids = project.status === "matching" || project.status === "published" || project.status === "negotiating";
    if (!showBids) return;

    setQuotesLoading(true);
    getToken().then((token) =>
      getProjectQuotesAPI(project.id, token)
        .then((data) => setQuotes(Array.isArray(data) ? data : []))
        .catch((err) => console.error("取得投標清單失敗", err))
        .finally(() => setQuotesLoading(false))
    );
  }, [project?.id, project?.status, getToken]);

  // 檢查接案者是否已對此專案投標
  useEffect(() => {
    if (!project?.id) return;
    getToken().then((token) =>
      getMyQuoteAPI(project.id, token)
        .then((quote) => {
          if (quote && quote.status !== "rejected" && quote.status !== "withdrawn") {
            setHasSubmitted(true);
            setCurrentQuoteId(quote.id);
          }
        })
        .catch(() => {/* 查無報價屬正常情況，靜默處理 */ })
    );
  }, [project?.id, getToken]);

  // 返回連結
=======
  // 返回連結處理
>>>>>>> origin/trustcase_dev_v2
  const fromParam = searchParams.get("from") || location.state?.from;
  const backLink = fromParam === "mine" ? "/projects/mine" : fromParam === "bids" ? "/projects/mine" : "/projects/browse";
  const backLabel = fromParam === "mine" ? "返回我的案件" : fromParam === "bids" ? "返回我的投標" : "返回案件大廳";

<<<<<<< HEAD
=======
  // 投標狀態
  const [bidAmount, setBidAmount] = useState("");
  const [bidDuration, setBidDuration] = useState("");
  const [bidSummary, setBidSummary] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

>>>>>>> origin/trustcase_dev_v2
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

  const handleSubmitBid = async () => {
    if (!bidAmount || !bidDuration || !bidSummary) {
      toast({ title: "請填寫所有必填欄位", variant: "destructive" });
      return;
    }
<<<<<<< HEAD
    if (Number(bidAmount) <= 0) {
      toast({ title: "報價金額必須大於 0", variant: "destructive" });
      return;
    }
    if (Number(bidDuration) <= 0) {
      toast({ title: "預計工期必須大於 0", variant: "destructive" });
      return;
    }
    if (bidSummary.trim().length < 10) {
      toast({ title: "投標說明請至少填寫 10 個字", variant: "destructive" });
      return;
    }
    if (!project?.id) return;

    setIsSubmitting(true);
    try {
      const createdQuote = await submitQuoteAPI(
        project.id,
        Number(bidAmount),
        Number(bidDuration),
        bidSummary,
        null
      );
      setShowBidModal(false);
      setHasSubmitted(true);
      if (createdQuote?.id) setCurrentQuoteId(createdQuote.id);
      toast({ title: "投標成功！等待案主審核中" });
    } catch (error: any) {
      const detail = error.response?.data?.detail;
      let errorMsg = "請稍後再試";
      if (Array.isArray(detail)) errorMsg = detail.map((e: any) => e.msg).join(", ");
      else if (typeof detail === "string") errorMsg = detail;
      toast({ title: "投標失敗", description: errorMsg, variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleWithdrawBid = async () => {
    if (!project?.id || !currentQuoteId) return;
    try {
      await withdrawQuoteAPI(project.id, currentQuoteId, null);
      toast({ title: "已成功撤回投標" });
      setHasSubmitted(false);
      setCurrentQuoteId(null);
    } catch (error: any) {
      const detail = error.response?.data?.detail;
      const errorMsg = typeof detail === "string" ? detail : "撤回失敗，請稍後再試";
      toast({ title: "撤回失敗", description: errorMsg, variant: "destructive" });
    }
  };

  // ── Loading ─────────────────────────────────────────────────
=======
    setIsSubmitting(true);
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setIsSubmitting(false);
    setShowBidModal(false);
    toast({ title: "投標成功！等待案主審核中" });
  };

>>>>>>> origin/trustcase_dev_v2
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
              <Skeleton className="h-64 w-full" />
            </div>
          </div>
        </div>
      </ProjectsLayout>
    );
  }

  if (error || !project) {
    return (
      <ProjectsLayout>
        <div className="text-center py-16">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">抱歉，找不到該專案</h2>
          <Button asChild>
            <Link to="/projects/browse">返回案件大廳</Link>
          </Button>
        </div>
      </ProjectsLayout>
    );
  }

<<<<<<< HEAD
  // 是否顯示投標清單（案主視角，專案處於配對中）
  const showBidsSection = project.status === "matching" || project.status === "published" || project.status === "negotiating";

  return (
    <ProjectsLayout>
      {/* Back */}
=======
  return (
    <ProjectsLayout>
      {/* Back Button */}
>>>>>>> origin/trustcase_dev_v2
      <div className="mb-4">
        <Button variant="ghost" size="sm" asChild className="gap-1 text-gray-500 hover:text-gray-900 -ml-2">
          <Link to={backLink}>
            <ArrowLeft className="w-4 h-4" />
            {backLabel}
          </Link>
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
<<<<<<< HEAD
        {/* ── Main Content ──────────────────────────────────── */}
=======
        {/* Main Content (圖 1 紅色框框處連動後端資料) */}
>>>>>>> origin/trustcase_dev_v2
        <div className="lg:col-span-2 space-y-6">
          {/* Header */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <ProjectStatusBadge status={project.status} />
              {project.project_type === "team" && (
                <Badge variant="secondary" className="bg-purple-100 text-purple-700">
                  <Users className="w-3 h-3 mr-1" />
                  {projectTypeLabels[project.project_type]}
                </Badge>
              )}
<<<<<<< HEAD
              {project.category && (
                <Badge variant="outline">
                  {projectCategoryLabels[project.category] || "其他"}
                </Badge>
              )}
=======
              <Badge variant="outline">
                {projectCategoryLabels[project.category] || "其他"}
              </Badge>
>>>>>>> origin/trustcase_dev_v2
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">{project.title}</h1>
            <p className="text-sm text-gray-500">
              發布於 {format(new Date(project.created_at), "yyyy 年 MM 月 dd 日", { locale: zhTW })}
            </p>
          </div>

          <Separator />

          {/* Description */}
          <div className="prose prose-gray max-w-none">
            <div className="whitespace-pre-wrap text-gray-700 leading-relaxed">
<<<<<<< HEAD
              {project.description || "（暫無描述）"}
=======
              {project.description}
>>>>>>> origin/trustcase_dev_v2
            </div>
          </div>

          <Separator />

<<<<<<< HEAD
          {/* ── 投標清單（案主視角）── */}
          {showBidsSection && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Briefcase className="w-5 h-5 text-primary-600" />
                  收到的投標
                  {quotes.length > 0 && (
                    <Badge variant="secondary" className="ml-1 text-xs">
                      {quotes.length} 位
                    </Badge>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {quotesLoading ? (
                  <div className="space-y-3">
                    <Skeleton className="h-20 w-full" />
                    <Skeleton className="h-20 w-full" />
                  </div>
                ) : quotes.length === 0 ? (
                  <div className="text-center py-8 text-gray-400">
                    <TrendingUp className="w-8 h-8 mx-auto mb-2 opacity-40" />
                    <p className="text-sm">目前尚未收到任何投標</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {quotes.map((quote) => (
                      <BidderCard key={quote.id} quote={quote} />
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* ── 交付標準（無 API，隱藏區塊） ── */}
          {/* 等後端有 /projects/{id}/criteria 端點再顯示 */}

          {/* ── 里程碑（無 API，隱藏區塊） ── */}
          {/* 等後端有 /projects/{id}/milestones 端點再顯示 */}

          {/* ── Q&A（無 API，隱藏區塊） ── */}
          {/* 等後端有 /projects/{id}/qa 端點再顯示 */}
        </div>

        {/* ── Sidebar ───────────────────────────────────────── */}
=======
          {/* Acceptance Criteria - 保留原始假資料呈現 */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-primary-600" />
                交付標準
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {mockCriteria.map((c) => (
                  <div key={c.id} className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-gray-300 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-700">{c.description}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Milestones - 保留原始假資料呈現 */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">里程碑規劃</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {mockMilestones.map((m) => (
                  <MilestoneCard key={m.id} milestone={m} />
                ))}
              </div>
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
                    {qa.answer ? (
                      <p className="text-gray-600 pl-4 border-l-2 border-primary-200">A: {qa.answer}</p>
                    ) : (
                      <p className="text-gray-400 text-sm pl-4">等待案主回覆中...</p>
                    )}
                  </div>
                ))}
              </div>
              <Button variant="outline" className="mt-4 w-full">提出問題</Button>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
>>>>>>> origin/trustcase_dev_v2
        <div className="space-y-6">
          {/* Client Info */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">案主資訊</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-3 mb-4">
                <Avatar className="h-12 w-12">
                  <AvatarImage src={project.client?.avatar_url || undefined} />
                  <AvatarFallback className="bg-primary-100 text-primary-600">
                    {project.is_anonymous ? "?" : project.client?.display_name?.[0]?.toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-medium text-gray-900">
<<<<<<< HEAD
                    {project.is_anonymous ? "匿名案主" : (project.client?.display_name || "—")}
=======
                    {project.is_anonymous ? "匿名案主" : (project.client?.display_name || "TechCorp")}
>>>>>>> origin/trustcase_dev_v2
                  </p>
                  <div className="flex items-center gap-1 text-xs text-gray-500">
                    <Shield className="w-3 h-3 text-green-500" />
                    已驗證
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Budget & Duration */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">預算與工期</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
<<<<<<< HEAD
              {(project.budget_min != null || project.budget_max != null) && (
                <div className="flex items-center gap-3">
                  <DollarSign className="w-5 h-5 text-primary-600" />
                  <div>
                    <p className="text-sm text-gray-500">預算範圍</p>
                    <p className="font-semibold text-gray-900">
                      {project.budget_min != null && project.budget_max != null
                        ? `NT$ ${project.budget_min.toLocaleString()} - ${project.budget_max.toLocaleString()}`
                        : project.budget_min != null
                          ? `NT$ ${project.budget_min.toLocaleString()} 起`
                          : `NT$ ${project.budget_max?.toLocaleString()} 以下`}
                    </p>
                  </div>
                </div>
              )}
              {project.duration_weeks != null && (
                <div className="flex items-center gap-3">
                  <Clock className="w-5 h-5 text-primary-600" />
                  <div>
                    <p className="text-sm text-gray-500">預計工期</p>
                    <p className="font-semibold text-gray-900">{project.duration_weeks} 週</p>
                  </div>
                </div>
              )}
=======
              <div className="flex items-center gap-3">
                <DollarSign className="w-5 h-5 text-primary-600" />
                <div>
                  <p className="text-sm text-gray-500">預算範圍</p>
                  <p className="font-semibold text-gray-900">
                    NT$ {project.budget_min?.toLocaleString()} - {project.budget_max?.toLocaleString()}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Clock className="w-5 h-5 text-primary-600" />
                <div>
                  <p className="text-sm text-gray-500">預計工期</p>
                  <p className="font-semibold text-gray-900">{project.duration_weeks} 週</p>
                </div>
              </div>
>>>>>>> origin/trustcase_dev_v2
              {project.deadline_at && (
                <div className="flex items-center gap-3">
                  <Calendar className="w-5 h-5 text-primary-600" />
                  <div>
                    <p className="text-sm text-gray-500">截止日期</p>
                    <p className="font-semibold text-gray-900">
                      {format(new Date(project.deadline_at), "yyyy-MM-dd")}
                    </p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Skills */}
<<<<<<< HEAD
          {project.skills && project.skills.length > 0 && (
=======
          {project.skills && (
>>>>>>> origin/trustcase_dev_v2
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">所需技能</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {project.skills.map((skill: string) => (
                    <Badge key={skill} variant="secondary">{skill}</Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

<<<<<<< HEAD
          {/* CTA */}
          <div className="space-y-3">
            {!hasSubmitted ? (
              <Button className="w-full" size="lg" onClick={() => setShowBidModal(true)}>
                立即投標
              </Button>
            ) : (
              <>
                <Button className="w-full" size="lg" disabled>
                  <CheckCircle className="w-5 h-5 mr-2" />
                  已提出投標
                </Button>
                <Button variant="destructive" className="w-full" onClick={handleWithdrawBid}>
                  撤回投標
                </Button>
              </>
            )}
=======
          {/* CTA Buttons */}
          <div className="space-y-3">
            <Button className="w-full" size="lg" onClick={() => setShowBidModal(true)}>
              立即投標
            </Button>
>>>>>>> origin/trustcase_dev_v2
            <div className="flex gap-2">
              <Button variant="outline" className="flex-1" onClick={handleFavorite}>
                <Heart className={cn("w-4 h-4 mr-2", isFavorited && "fill-red-500 text-red-500")} />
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

<<<<<<< HEAD
      {/* ── 投標彈窗 ──────────────────────────────────────────── */}
      <Dialog open={showBidModal} onOpenChange={setShowBidModal}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="text-xl">填寫投標資訊</DialogTitle>
            <DialogDescription>
              請根據專案需求提供您的報價與預計完成時間。
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-6 py-4">
            {/* 報價金額 */}
            <div className="grid gap-2">
              <Label htmlFor="bidAmount" className="flex items-center gap-1">
                報價金額 (NT$) <span className="text-red-500">*</span>
              </Label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  id="bidAmount"
                  type="number"
                  placeholder="例如：50,000"
                  className="pl-9"
                  value={bidAmount}
                  onChange={(e) => setBidAmount(e.target.value)}
                />
              </div>
              {(project.budget_min != null || project.budget_max != null) && (
                <p className="text-xs text-gray-500">
                  建議參考案主預算：NT$ {project.budget_min?.toLocaleString()} - {project.budget_max?.toLocaleString()}
                </p>
              )}
            </div>

            {/* 預計工期 */}
            <div className="grid gap-2">
              <Label htmlFor="bidDuration" className="flex items-center gap-1">
                預計工期 (天) <span className="text-red-500">*</span>
              </Label>
              <div className="relative">
                <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  id="bidDuration"
                  type="number"
                  placeholder="例如：30"
                  className="pl-9"
                  value={bidDuration}
                  onChange={(e) => setBidDuration(e.target.value)}
                />
              </div>
              {project.duration_weeks != null && (
                <p className="text-xs text-gray-500">案主預計時間：{project.duration_weeks} 週</p>
              )}
            </div>

            {/* 投標說明 */}
            <div className="grid gap-2">
              <Label htmlFor="bidSummary" className="flex items-center gap-1">
                投標說明 / 自我推薦 <span className="text-red-500">*</span>
              </Label>
              <Textarea
                id="bidSummary"
                placeholder="請簡述您如何達成此專案目標，或過往相關經驗..."
                className="min-h-[120px] resize-none"
                value={bidSummary}
                onChange={(e) => setBidSummary(e.target.value)}
              />
              <p className="text-xs text-gray-500">良好的說明能顯著提高中標機率</p>
            </div>
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setShowBidModal(false)} disabled={isSubmitting}>
              取消
            </Button>
            <Button
              onClick={handleSubmitBid}
              disabled={isSubmitting}
              className="bg-primary-600 hover:bg-primary-700"
            >
              {isSubmitting ? (
                <>
                  <span className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                  提交中...
                </>
              ) : (
                "確認投標"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
=======
      {/* Bid Modal ... */}
      <Dialog open={showBidModal} onOpenChange={setShowBidModal}>
        {/* ... Dialog 內容保持不變 ... */}
>>>>>>> origin/trustcase_dev_v2
      </Dialog>
    </ProjectsLayout>
  );
}