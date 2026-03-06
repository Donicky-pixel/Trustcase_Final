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
  MessageSquare,
  Shield,
  Star,
} from "lucide-react";
import { format } from "date-fns";
import { zhTW } from "date-fns/locale";
import { cn } from "@/lib/utils";
import type { Project, Milestone, AcceptanceCriteria, ProjectQA } from "@/types/projects";
import { projectTypeLabels, projectCategoryLabels, difficultyLabels } from "@/types/projects";
import { useToast } from "@/hooks/use-toast";
import { useAuth as useClerkAuth } from "@clerk/clerk-react";
import { submitQuoteAPI } from "@/api/quotes.api";

// Mock project data
const mockProject: Project = {
  id: "1",
  title: "電商後台管理系統開發",
  description: `## 專案描述

我們需要開發一個完整的電商後台管理系統，主要功能包含：

### 核心功能
- **商品管理**：商品上架、下架、編輯、分類管理
- **訂單管理**：訂單列表、訂單詳情、訂單狀態更新
- **會員管理**：會員列表、會員資料、消費紀錄
- **報表分析**：銷售報表、流量分析、商品排行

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
  {
    id: "m3",
    project_id: "1",
    title: "M3: 前端開發",
    description: "完成所有前端頁面開發",
    percentage: 25,
    amount: 25000,
    estimated_days: 14,
    order_index: 2,
    status: "pending",
    deadline_at: null,
    delivered_at: null,
    approved_at: null,
    paid_at: null,
    created_at: "2026-01-28T10:00:00Z",
    updated_at: "2026-01-28T10:00:00Z",
  },
  {
    id: "m4",
    project_id: "1",
    title: "M4: 後端開發",
    description: "完成所有 API 開發與資料庫設計",
    percentage: 30,
    amount: 30000,
    estimated_days: 14,
    order_index: 3,
    status: "pending",
    deadline_at: null,
    delivered_at: null,
    approved_at: null,
    paid_at: null,
    created_at: "2026-01-28T10:00:00Z",
    updated_at: "2026-01-28T10:00:00Z",
  },
  {
    id: "m5",
    project_id: "1",
    title: "M5: 測試與上線",
    description: "完成整合測試與部署上線",
    percentage: 15,
    amount: 15000,
    estimated_days: 7,
    order_index: 4,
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
  {
    id: "q2",
    project_id: "1",
    asked_by: "user-2",
    question: "現有的電商前台是用什麼技術開發的？",
    answer: null,
    answered_by: null,
    answered_at: null,
    created_at: "2026-01-30T09:00:00Z",
  },
];

export default function ProjectDetail() {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const { toast } = useToast();
  const { getToken } = useClerkAuth();
  const [project, setProject] = useState<Project | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isFavorited, setIsFavorited] = useState(false);
  const [showBidModal, setShowBidModal] = useState(false);

  // Determine back link based on referrer
  const fromParam = searchParams.get("from") || location.state?.from;
  const backLink = fromParam === "mine" ? "/projects/mine" : fromParam === "bids" ? "/projects/mine" : "/projects/browse";
  const backLabel = fromParam === "mine" ? "返回我的案件" : fromParam === "bids" ? "返回我的投標" : "返回案件大廳";

  // Bid form state
  const [bidAmount, setBidAmount] = useState("");
  const [bidDuration, setBidDuration] = useState("");
  const [bidSummary, setBidSummary] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    // Simulate loading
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
    toast({
      title: isFavorited ? "已取消收藏" : "已加入收藏",
    });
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

    if (bidSummary.length < 10) {
      toast({ title: "交付方案摘要至少需要 10 字", variant: "destructive" });
      return;
    }

    setIsSubmitting(true);
    try {
      const token = await getToken();
      await submitQuoteAPI(
        id as string,
        Number(bidAmount),
        Number(bidDuration),
        bidSummary,
        token
      );
      toast({ title: "投標成功！等待案主審核中" });
      setShowBidModal(false);
    } catch (error: any) {
      console.error("Submit bid failed:", error);
      toast({ 
        title: "投標失敗", 
        description: error?.response?.data?.detail || "請稍後再試",
        variant: "destructive" 
      });
    } finally {
      setIsSubmitting(false);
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

  if (!project) {
    return (
      <ProjectsLayout>
        <div className="text-center py-16">
          <p className="text-gray-500">案件不存在或已被刪除</p>
          <Link to="/projects/browse" className="text-primary-600 hover:underline mt-4 inline-block">
            返回案件大廳
          </Link>
        </div>
      </ProjectsLayout>
    );
  }

  return (
    <ProjectsLayout>
      {/* Back Button */}
      <div className="mb-4">
        <Button variant="ghost" size="sm" asChild className="gap-1 text-gray-500 hover:text-gray-900 -ml-2">
          <Link to={backLink}>
            <ArrowLeft className="w-4 h-4" />
            {backLabel}
          </Link>
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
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
              <Badge variant="outline">
                {projectCategoryLabels[project.category]}
              </Badge>
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">{project.title}</h1>
            <p className="text-sm text-gray-500">
              發布於 {format(new Date(project.created_at), "yyyy 年 MM 月 dd 日", { locale: zhTW })}
            </p>
          </div>

          <Separator />

          {/* Description */}
          <div className="prose prose-gray max-w-none">
            <div className="whitespace-pre-wrap text-gray-700">
              {project.description}
            </div>
          </div>

          <Separator />

          {/* Acceptance Criteria */}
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

          {/* Milestones */}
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
              {mockQA.length === 0 ? (
                <p className="text-gray-500 text-center py-4">
                  還沒有人提問
                </p>
              ) : (
                <div className="space-y-4">
                  {mockQA.map((qa) => (
                    <div key={qa.id} className="border-b border-border pb-4 last:border-0">
                      <p className="font-medium text-gray-900 mb-2">
                        Q: {qa.question}
                      </p>
                      {qa.answer ? (
                        <p className="text-gray-600 pl-4 border-l-2 border-primary-200">
                          A: {qa.answer}
                        </p>
                      ) : (
                        <p className="text-gray-400 text-sm pl-4">
                          等待案主回覆中...
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
              <Button variant="outline" className="mt-4 w-full">
                提出問題
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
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
                    {project.is_anonymous
                      ? "?"
                      : project.client?.display_name?.[0]?.toUpperCase() || "?"}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-medium text-gray-900">
                    {project.is_anonymous ? "匿名案主" : project.client?.display_name}
                  </p>
                  <div className="flex items-center gap-1 text-xs text-gray-500">
                    <Shield className="w-3 h-3 text-green-500" />
                    已驗證
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-gray-500">發案數</p>
                  <p className="font-medium">12 件</p>
                </div>
                <div>
                  <p className="text-gray-500">成功率</p>
                  <p className="font-medium">95%</p>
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
                  <p className="font-semibold text-gray-900">
                    {project.duration_weeks} 週
                  </p>
                </div>
              </div>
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
              {project.difficulty && (
                <div className="flex items-center gap-3">
                  <Star className="w-5 h-5 text-primary-600" />
                  <div>
                    <p className="text-sm text-gray-500">專案難度</p>
                    <p className="font-semibold text-gray-900">
                      {difficultyLabels[project.difficulty]}
                    </p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Skills */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">所需技能</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {project.skills?.map((skill) => (
                  <Badge key={skill} variant="secondary">
                    {skill}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* CTA Buttons */}
          <div className="space-y-3">
            <Button className="w-full" size="lg" onClick={() => setShowBidModal(true)}>
              立即投標
            </Button>
            {project.project_type === "team" && (
              <Button variant="outline" className="w-full" size="lg">
                <Users className="w-4 h-4 mr-2" />
                組隊投標
              </Button>
            )}
            <div className="flex gap-2">
              <Button
                variant="outline"
                className="flex-1"
                onClick={handleFavorite}
              >
                <Heart
                  className={cn(
                    "w-4 h-4 mr-2",
                    isFavorited ? "fill-red-500 text-red-500" : ""
                  )}
                />
                收藏
              </Button>
              <Button variant="outline" className="flex-1" onClick={handleShare}>
                <Share2 className="w-4 h-4 mr-2" />
                分享
              </Button>
            </div>
          </div>

          {/* Info */}
          <p className="text-xs text-gray-400 text-center">
            已收到 {project.bid_count} 個投標
          </p>
        </div>
      </div>

      {/* Bid Modal */}
      <Dialog open={showBidModal} onOpenChange={setShowBidModal}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>投標 - {project.title}</DialogTitle>
            <DialogDescription>
              填寫你的報價與交付方案
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="bidAmount">報價金額 *</Label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">
                  NT$
                </span>
                <Input
                  id="bidAmount"
                  type="number"
                  placeholder="100000"
                  value={bidAmount}
                  onChange={(e) => setBidAmount(e.target.value)}
                  className="pl-12"
                />
              </div>
              <p className="text-xs text-gray-500">
                建議範圍：NT$ {project.budget_min?.toLocaleString()} - {project.budget_max?.toLocaleString()}
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="bidDuration">預估工期 (週) *</Label>
              <Input
                id="bidDuration"
                type="number"
                placeholder="6"
                value={bidDuration}
                onChange={(e) => setBidDuration(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="bidSummary">交付方案摘要 *</Label>
              <Textarea
                id="bidSummary"
                placeholder="說明你將如何完成此專案..."
                value={bidSummary}
                onChange={(e) => setBidSummary(e.target.value)}
                rows={5}
              />
              <p className="text-xs text-gray-500">
                至少 10 字 ({bidSummary.length}/10)
              </p>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowBidModal(false)} disabled={isSubmitting}>
              取消
            </Button>
            <Button onClick={handleSubmitBid} disabled={isSubmitting}>
              {isSubmitting ? "送出中..." : "送出投標"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </ProjectsLayout>
  );
}
