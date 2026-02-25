import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { InviteBidModal } from "@/components/talents/InviteBidModal";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Breadcrumb, BreadcrumbItem, BreadcrumbLink,
  BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import {
  Clock, CheckCircle, Package, Star,
  Heart, MessageSquare, MapPin, Globe, ExternalLink,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "@/hooks/use-toast";
import type { PortfolioItem, ServiceSettings } from "@/types/profile";
import { workAvailabilityLabels } from "@/types/profile";

// ── [未啟用] 段位設定 — 待 user_ratings 實作後解開 ──
// import type { RankTier } from "@/types/user.types";
// const rankConfig: Record<string, { label: string; color: string; bgColor: string }> = {
//   iron:        { label: "鐵牌", color: "text-rank-iron",        bgColor: "bg-rank-iron/10" },
//   bronze:      { label: "銅牌", color: "text-rank-bronze",      bgColor: "bg-rank-bronze/10" },
//   silver:      { label: "銀牌", color: "text-rank-silver",      bgColor: "bg-rank-silver/10" },
//   gold:        { label: "金牌", color: "text-rank-gold",        bgColor: "bg-rank-gold/10" },
//   platinum:    { label: "白金", color: "text-rank-platinum",    bgColor: "bg-rank-platinum/10" },
//   diamond:     { label: "鑽石", color: "text-rank-diamond",     bgColor: "bg-rank-diamond/10" },
//   master:      { label: "大師", color: "text-rank-master",      bgColor: "bg-rank-master/10" },
//   grandmaster: { label: "宗師", color: "text-rank-grandmaster", bgColor: "bg-gray-900/10" },
// };


const roleLabels: Record<string, string> = {
  frontend:  "Frontend Developer",
  backend:   "Backend Developer",
  fullstack: "Full-stack Developer",
  ui_ux:     "UI/UX Designer",
  pm:        "Project Manager",
  devops:    "DevOps Engineer",
  qa:        "QA Engineer",
};

// ── 技能分類設定 ──────────────────────────────────
const categoryConfig: Record<string, { label: string; color: string }> = {
  professional_role: { label: "專業角色",    color: "bg-blue-100 text-blue-700" },
  domain:            { label: "領域",        color: "bg-purple-100 text-purple-700" },
  language:          { label: "程式語言",    color: "bg-green-100 text-green-700" },
  framework:         { label: "框架 / 工具", color: "bg-orange-100 text-orange-700" },
};

// ── 可接案狀態樣式 ────────────────────────────────
const availabilityStyle: Record<string, { color: string; dot: string }> = {
  available:   { color: "text-success", dot: "bg-success" },
  busy:        { color: "text-gray-400", dot: "bg-gray-300" },
  unavailable: { color: "text-gray-400", dot: "bg-gray-300" },
};

// ── 型別定義 ──────────────────────────────────────
interface Skill {
  name: string;
  category: string;
}

interface Rating {
  overall_rating: number;
  comment: string | null;
  created_at: string;
}

interface TalentDetail {
  id: string;
  displayName: string;
  avatarUrl: string | null;
  bio: string | null;
  location: string | null;
  timezone: string | null;
  completedProjects: number;
  onTimeRate: number;
  firstPassRate: number;
  skills: Skill[];
  averageRating: number | null;
  totalReviews: number;
  recentRatings: Rating[];
  portfolio: PortfolioItem[];
  serviceSettings: ServiceSettings | null;
  // [未啟用] 待 API 支援後加回
  role: string | null;  // 從 professional_role 技能取得
  // rankTier: string;
  // rankRating: number;
}

const mockProjects = [
  { id: "proj-1", title: "電商後台管理系統" },
  { id: "proj-2", title: "社群平台 App" },
];

export default function TalentDetail() {
  const { id } = useParams<{ id: string }>();
  const [talent, setTalent] = useState<TalentDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isFavorited, setIsFavorited] = useState(false);
  const [inviteModalOpen, setInviteModalOpen] = useState(false);

  useEffect(() => {
    if (!id) return;
    const fetchTalent = async () => {
      try {
        setIsLoading(true);
        const res = await fetch(`/api/v1/talents/${id}`);
        if (res.status === 404) throw new Error("找不到此人才");
        if (!res.ok) throw new Error("載入失敗，請稍後再試");

        const data = await res.json();
        const stats = data.freelancer_stats ?? {};
        const svc = data.service_settings ?? null;

        const skills: Skill[] = (data.user_skills ?? [])
          .map((us: any) => ({
            name: us.skills?.name,
            category: us.skills?.category ?? "framework",
          }))
          .filter((s: Skill) => s.name);

        const roleSkill = skills.find((s) => s.category === "professional_role");
        setTalent({
          id: data.id,
          displayName: data.display_name ?? "未命名",
          avatarUrl: data.avatar_url ?? null,
          bio: data.bio ?? null,
          location: data.location ?? null,
          timezone: data.timezone ?? null,
          onTimeRate: stats.on_time_rate
            ? Math.round(Number(stats.on_time_rate) * 100)
            : 0,
          firstPassRate: stats.first_pass_rate
            ? Math.round(Number(stats.first_pass_rate) * 100)
            : 0,
          completedProjects: stats.completed_projects ?? 0,
          skills,
          averageRating: data.average_rating ?? null,
          totalReviews: data.total_reviews ?? 0,
          recentRatings: data.recent_ratings ?? [],
          portfolio: data.user_portfolio_items ?? [],
          serviceSettings: svc,
          role: roleSkill?.name ?? null,
          // [未啟用] 待 API 支援後加回
          // role: data.role ?? "",
          // rankTier: data.rank_tier ?? "iron",
          // rankRating: data.rank_rating ?? 0,
        });
        
        document.title = `${data.display_name} - TrustCase`;
      } catch (err: any) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };
    fetchTalent();
  }, [id]);

  const handleToggleFavorite = () => {
    setIsFavorited(!isFavorited);
    toast({ title: isFavorited ? "已取消收藏" : "已加入收藏" });
  };

  const handleSubmitInvite = (_projectId: string, _message: string) => {
    toast({
      title: "邀請已送出",
      description: `已成功邀請 ${talent?.displayName} 投標`,
    });
    setInviteModalOpen(false);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-gray-50">
        <Header />
        <main className="flex-1 container-tight py-8">
          <Skeleton className="h-8 w-64 mb-8" />
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <Skeleton className="h-48 w-full" />
              <Skeleton className="h-32 w-full" />
              <Skeleton className="h-48 w-full" />
            </div>
            <div className="space-y-6">
              <Skeleton className="h-64 w-full" />
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex flex-col bg-gray-50">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <p className="text-gray-500">{error}</p>
        </main>
        <Footer />
      </div>
    );
  }

  if (!talent) return null;

  const svc = talent.serviceSettings;
  const availLabel = workAvailabilityLabels[svc?.availability ?? ""] ?? null;
  const availStyle = availabilityStyle[svc?.availability ?? ""] ?? null;

  // [未啟用] 段位 — 待 API 支援後解開
  // const rank = rankConfig[talent.rankTier] || rankConfig.iron;

  const serviceTypes: string[] = [];
  if (svc?.accept_fixed_price) serviceTypes.push("固定報價");
  if (svc?.accept_hourly) serviceTypes.push("時薪計費");
  if (svc?.accept_long_term) serviceTypes.push("長期合作");

  const skillsByCategory = Object.keys(categoryConfig).reduce((acc, cat) => {
    const items = talent.skills.filter((s) => s.category === cat);
    if (items.length > 0) acc[cat] = items;
    return acc;
  }, {} as Record<string, Skill[]>);

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Header />
      <main className="flex-1">

        {/* Breadcrumb */}
        <div className="bg-background border-b border-gray-200">
          <div className="container-tight py-4">
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink asChild>
                    <Link to="/talents">人才庫</Link>
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage>{talent.displayName}</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>
        </div>

        <div className="container-tight py-8">
          <div className="grid lg:grid-cols-3 gap-8">

            {/* ── 主內容 ── */}
            <div className="lg:col-span-2 space-y-6">

              {/* Profile Header */}
              <Card>
                <CardContent className="p-6">
                  <div className="flex flex-col sm:flex-row gap-6">
                    {/* Avatar */}
                    <div className="relative flex-shrink-0">
                      {talent.avatarUrl ? (
                        <img
                          src={talent.avatarUrl}
                          alt={talent.displayName}
                          className="w-24 h-24 rounded-full object-cover"
                        />
                      ) : (
                        <div className="w-24 h-24 rounded-full bg-primary-100 flex items-center justify-center">
                          <span className="text-3xl font-bold text-primary-600">
                            {talent.displayName[0]}
                          </span>
                        </div>
                      )}
                      {svc?.availability === "available" && (
                        <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-success rounded-full border-2 border-white" />
                      )}
                    </div>

                    {/* Info */}
                    <div className="flex-1">
                      <div className="flex items-start justify-between gap-4 mb-2">
                        <div>
                          <h1 className="text-h2 text-gray-900">{talent.displayName}</h1>
                          {/* [未啟用] 角色標籤 — 待 users 表加入 role 後解開 */}
                          {talent.role && <p className="text-body-lg text-gray-600">{talent.role}</p>}
                        </div>
                        {/* [未啟用] 段位 Badge — 待 rank_tier 欄位實作後解開 */}
                        {/* <Badge className={cn("hidden sm:flex", rank.bgColor, rank.color)}>
                          {rank.label}
                        </Badge> */}
                      </div>

                      <div className="flex flex-wrap items-center gap-4 text-body-sm text-gray-500 mb-4">
                        {talent.location && (
                          <span className="flex items-center gap-1">
                            <MapPin className="w-4 h-4" />
                            {talent.location}
                          </span>
                        )}
                        {availLabel && availStyle && (
                          <span className={cn("flex items-center gap-1", availStyle.color)}>
                            <span className={cn("w-2 h-2 rounded-full", availStyle.dot)} />
                            {availLabel}
                          </span>
                        )}
                        {talent.timezone && (
                          <span className="flex items-center gap-1">
                            <Globe className="w-4 h-4" />
                            {talent.timezone}
                          </span>
                        )}
                      </div>

                      {/* [未啟用] 手機版段位 Badge — 待 rank_tier 實作後解開 */}
                      {/* <div className="flex items-center gap-2 mb-4 sm:hidden">
                        <Badge className={cn(rank.bgColor, rank.color)}>
                          {rank.label} · Rating {talent.rankRating}
                        </Badge>
                      </div> */}

                      <div className="flex flex-wrap gap-3">
                        <Button
                          variant="outline"
                          onClick={handleToggleFavorite}
                          className={cn(isFavorited && "text-red-500 border-red-200")}
                        >
                          <Heart className={cn("w-4 h-4 mr-2", isFavorited && "fill-red-500")} />
                          {isFavorited ? "已收藏" : "收藏"}
                        </Button>
                        <Button onClick={() => setInviteModalOpen(true)}>邀請投標</Button>
                        <Button variant="outline">
                          <MessageSquare className="w-4 h-4 mr-2" />
                          發送訊息
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* KPI Stats */}
              <Card>
                <CardContent className="p-6">
                  <div className={cn(
                    "grid gap-4",
                    talent.averageRating !== null
                      ? "grid-cols-2 sm:grid-cols-4"
                      : "grid-cols-3"
                  )}>
                    <div className="text-center p-4 bg-gray-50 rounded-lg">
                      <Clock className="w-6 h-6 text-primary mx-auto mb-2" />
                      <p className="text-h3 text-gray-900">{talent.onTimeRate}%</p>
                      <p className="text-caption text-gray-500">準時率</p>
                    </div>
                    <div className="text-center p-4 bg-gray-50 rounded-lg">
                      <CheckCircle className="w-6 h-6 text-success mx-auto mb-2" />
                      <p className="text-h3 text-gray-900">{talent.firstPassRate}%</p>
                      <p className="text-caption text-gray-500">一次驗收</p>
                    </div>
                    <div className="text-center p-4 bg-gray-50 rounded-lg">
                      <Package className="w-6 h-6 text-primary mx-auto mb-2" />
                      <p className="text-h3 text-gray-900">{talent.completedProjects}</p>
                      <p className="text-caption text-gray-500">完成專案</p>
                    </div>
                    {/* 平均評分 — 有資料才顯示 */}
                    {talent.averageRating !== null && (
                      <div className="text-center p-4 bg-gray-50 rounded-lg">
                        <Star className="w-6 h-6 text-warning mx-auto mb-2" />
                        <p className="text-h3 text-gray-900">{talent.averageRating}</p>
                        <p className="text-caption text-gray-500">
                          平均評分（{talent.totalReviews} 評）
                        </p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* About */}
              {talent.bio && (
                <Card>
                  <CardHeader><CardTitle>關於我</CardTitle></CardHeader>
                  <CardContent>
                    <p className="text-body text-gray-700 whitespace-pre-line">
                      {talent.bio}
                    </p>
                  </CardContent>
                </Card>
              )}

              {/* Skills — 依分類分組 */}
              {Object.keys(skillsByCategory).length > 0 && (
                <Card>
                  <CardHeader><CardTitle>專業技能</CardTitle></CardHeader>
                  <CardContent className="space-y-4">
                    {Object.entries(skillsByCategory).map(([cat, skills], idx) => {
                      const config = categoryConfig[cat];
                      return (
                        <div key={cat}>
                          {idx > 0 && <Separator className="mb-4" />}
                          <p className="text-caption text-gray-500 mb-2">{config.label}</p>
                          <div className="flex flex-wrap gap-2">
                            {skills.map((skill) => (
                              <Badge
                                key={skill.name}
                                className={cn("text-body-sm border-0", config.color)}
                              >
                                {skill.name}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </CardContent>
                </Card>
              )}

              {/* Portfolio */}
              {talent.portfolio.length > 0 && (
                <Card>
                  <CardHeader><CardTitle>作品集</CardTitle></CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                      {talent.portfolio.map((item) => (
                        <a
                          key={item.id}
                          href={item.project_url ?? "#"}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group relative aspect-video bg-gray-100 rounded-lg overflow-hidden hover:ring-2 hover:ring-primary transition-all"
                        >
                          {item.thumbnail_url ? (
                            <img
                              src={item.thumbnail_url}
                              alt={item.title}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-gray-200">
                              <span className="text-caption text-gray-400">無預覽圖</span>
                            </div>
                          )}
                          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            <span className="text-white text-body-sm flex items-center gap-1">
                              {item.title}
                              <ExternalLink className="w-4 h-4" />
                            </span>
                          </div>
                        </a>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* [未啟用] 成功案例 — 待 user_ratings 有 project 關聯資料後解開 */}
              {/* {talent.successCases && talent.successCases.length > 0 && (
                <Card>
                  <CardHeader><CardTitle>成功案例</CardTitle></CardHeader>
                  <CardContent className="space-y-4">
                    {talent.successCases.map((caseItem, index) => (
                      <div key={caseItem.id}>
                        {index > 0 && <Separator className="my-4" />}
                        <div>
                          <div className="flex items-start justify-between mb-2">
                            <h4 className="text-body font-medium text-gray-900">
                              {caseItem.projectTitle}
                            </h4>
                            <div className="flex items-center gap-1 text-warning">
                              <Star className="w-4 h-4 fill-warning" />
                              <span className="text-body-sm font-medium">{caseItem.rating}</span>
                            </div>
                          </div>
                          <p className="text-caption text-gray-500 mb-2">
                            {caseItem.completedAt} · NT$ {caseItem.amount.toLocaleString()}
                          </p>
                          <p className="text-body-sm text-gray-600 italic">
                            「{caseItem.review}」
                          </p>
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              )} */}

              {/* 評價紀錄 */}
              {talent.recentRatings.length > 0 && (
                <Card>
                  <CardHeader><CardTitle>評價紀錄</CardTitle></CardHeader>
                  <CardContent className="space-y-4">
                    {talent.recentRatings.map((r, index) => (
                      <div key={index}>
                        {index > 0 && <Separator className="my-4" />}
                        <div className="flex items-center justify-between mb-1">
                          <div className="flex items-center gap-1 text-warning">
                            <Star className="w-4 h-4 fill-warning" />
                            <span className="text-body-sm font-medium">{r.overall_rating}</span>
                          </div>
                          <span className="text-caption text-gray-400">
                            {new Date(r.created_at).toLocaleDateString("zh-TW", {
                              year: "numeric",
                              month: "long",
                            })}
                          </span>
                        </div>
                        {r.comment && (
                          <p className="text-body-sm text-gray-600 italic">「{r.comment}」</p>
                        )}
                      </div>
                    ))}
                  </CardContent>
                </Card>
              )}
            </div>

            {/* ── Sidebar ── */}
            <div className="space-y-6">

              {/* 服務資訊 */}
              {svc && (
                <Card>
                  <CardHeader><CardTitle>服務資訊</CardTitle></CardHeader>
                  <CardContent className="space-y-4">
                    {(svc.hourly_rate_min || svc.hourly_rate_max) && (
                      <>
                        <div>
                          <p className="text-caption text-gray-500 mb-1">時薪範圍</p>
                          <p className="text-body font-medium text-gray-900">
                            NT$ {svc.hourly_rate_min?.toLocaleString()}
                            {svc.hourly_rate_max
                              ? ` - ${svc.hourly_rate_max.toLocaleString()}`
                              : "+"}
                          </p>
                        </div>
                        <Separator />
                      </>
                    )}
                    {svc.project_budget_min && (
                      <>
                        <div>
                          <p className="text-caption text-gray-500 mb-1">專案預算起</p>
                          <p className="text-body font-medium text-gray-900">
                            NT$ {svc.project_budget_min.toLocaleString()}
                          </p>
                        </div>
                        <Separator />
                      </>
                    )}
                    {serviceTypes.length > 0 && (
                      <>
                        <div>
                          <p className="text-caption text-gray-500 mb-2">可接案類型</p>
                          <div className="flex flex-wrap gap-1.5">
                            {serviceTypes.map((type) => (
                              <Badge key={type} variant="outline" className="text-caption">
                                {type}
                              </Badge>
                            ))}
                          </div>
                        </div>
                        <Separator />
                      </>
                    )}
                    {svc.experience_level && (
                      <>
                        <div>
                          <p className="text-caption text-gray-500 mb-1">經驗等級</p>
                          <p className="text-body font-medium text-gray-900">
                            {svc.experience_level}
                          </p>
                        </div>
                        <Separator />
                      </>
                    )}
                    {talent.timezone && (
                      <div>
                        <p className="text-caption text-gray-500 mb-1">工作時區</p>
                        <p className="text-body font-medium text-gray-900">{talent.timezone}</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}

              {/* CTA */}
              <Card className="bg-primary-50 border-primary-200">
                <CardContent className="p-6 text-center">
                  <h3 className="text-h4 text-gray-900 mb-2">對這位人才有興趣？</h3>
                  <p className="text-body-sm text-gray-600 mb-4">邀請他來為你的專案提案</p>
                  <Button className="w-full" onClick={() => setInviteModalOpen(true)}>
                    邀請投標
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
      <Footer />

      <InviteBidModal
        isOpen={inviteModalOpen}
        onClose={() => setInviteModalOpen(false)}
        talentName={talent.displayName}
        talentId={talent.id}
        projects={mockProjects}
        onSubmit={handleSubmitInvite}
      />
    </div>
  );
}