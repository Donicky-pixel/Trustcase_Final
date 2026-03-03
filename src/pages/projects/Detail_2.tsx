//0 + 1 ， 串接api後的版本，成功呈現後端回傳的專案詳細資料，仍然保留原先頁面左邊及下面的里程碑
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

export default function ProjectDetail() {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const { toast } = useToast();

  // 2. 使用 Hook 取得真實資料 (圖 1 紅框處)
  const { project, loading: isLoading, error } = useProjectDetail(id);

  const [isFavorited, setIsFavorited] = useState(false);
  const [showBidModal, setShowBidModal] = useState(false);

  useEffect(() => {
    if (project) {
      document.title = `${project.title} - TrustCase`;
      setIsFavorited(project.is_favorited || false);
    }
  }, [project]);

  // 返回連結處理
  const fromParam = searchParams.get("from") || location.state?.from;
  const backLink = fromParam === "mine" ? "/projects/mine" : fromParam === "bids" ? "/projects/mine" : "/projects/browse";
  const backLabel = fromParam === "mine" ? "返回我的案件" : fromParam === "bids" ? "返回我的投標" : "返回案件大廳";

  // 投標狀態
  const [bidAmount, setBidAmount] = useState("");
  const [bidDuration, setBidDuration] = useState("");
  const [bidSummary, setBidSummary] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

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
    setIsSubmitting(true);
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setIsSubmitting(false);
    setShowBidModal(false);
    toast({ title: "投標成功！等待案主審核中" });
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
        {/* Main Content (圖 1 紅色框框處連動後端資料) */}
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
                {projectCategoryLabels[project.category] || "其他"}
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
            <div className="whitespace-pre-wrap text-gray-700 leading-relaxed">
              {project.description}
            </div>
          </div>

          <Separator />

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
                    {project.is_anonymous ? "匿名案主" : (project.client?.display_name || "TechCorp")}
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
          {project.skills && (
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

          {/* CTA Buttons */}
          <div className="space-y-3">
            <Button className="w-full" size="lg" onClick={() => setShowBidModal(true)}>
              立即投標
            </Button>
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

      {/* Bid Modal ... */}
      <Dialog open={showBidModal} onOpenChange={setShowBidModal}>
        {/* ... Dialog 內容保持不變 ... */}
      </Dialog>
    </ProjectsLayout>
  );
}