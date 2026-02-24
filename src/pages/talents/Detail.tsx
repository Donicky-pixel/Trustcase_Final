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
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import {
  Clock,
  CheckCircle,
  Package,
  Star,
  Heart,
  MessageSquare,
  MapPin,
  Globe,
  ExternalLink,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "@/hooks/use-toast";

const rankConfig: Record<string, { label: string; color: string; bgColor: string }> = {
  iron: { label: "鐵牌", color: "text-rank-iron", bgColor: "bg-rank-iron/10" },
  bronze: { label: "銅牌", color: "text-rank-bronze", bgColor: "bg-rank-bronze/10" },
  silver: { label: "銀牌", color: "text-rank-silver", bgColor: "bg-rank-silver/10" },
  gold: { label: "金牌", color: "text-rank-gold", bgColor: "bg-rank-gold/10" },
  platinum: { label: "白金", color: "text-rank-platinum", bgColor: "bg-rank-platinum/10" },
  diamond: { label: "鑽石", color: "text-rank-diamond", bgColor: "bg-rank-diamond/10" },
  master: { label: "大師", color: "text-rank-master", bgColor: "bg-rank-master/10" },
  grandmaster: { label: "宗師", color: "text-rank-grandmaster", bgColor: "bg-gray-900/10" },
};

const roleLabels: Record<string, string> = {
  frontend: "Frontend Developer",
  backend: "Backend Developer",
  fullstack: "Full-stack Developer",
  ui_ux: "UI/UX Designer",
  pm: "Project Manager",
  devops: "DevOps Engineer",
  qa: "QA Engineer",
};

// Mock talent detail
const mockTalent = {
  id: "user-1",
  displayName: "David Chen",
  role: "fullstack",
  location: "台北市",
  rankTier: "diamond",
  rankRating: 3820,
  skills: ["React", "Node.js", "TypeScript", "PostgreSQL", "AWS", "Docker", "GraphQL", "Redis", "Next.js"],
  onTimeRate: 98,
  firstPassRate: 92,
  completedProjects: 45,
  averageRating: 4.9,
  totalReviews: 38,
  isAvailable: true,
  bio: "我是一位有 5 年經驗的全端工程師，專精於 React、Node.js 和雲端架構。喜歡解決複雜的技術問題，擅長將商業需求轉化為優質的技術解決方案。過去曾參與多個電商、SaaS 平台的開發專案，對於系統架構設計和效能優化有豐富經驗。",
  hourlyRate: { min: 1500, max: 2500 },
  minProjectBudget: 30000,
  serviceTypes: ["網站開發", "API開發", "系統架構"],
  timezone: "UTC+8",
  portfolio: [
    { id: "1", title: "電商後台系統", thumbnail: "/placeholder.svg", url: "#" },
    { id: "2", title: "SaaS 管理平台", thumbnail: "/placeholder.svg", url: "#" },
    { id: "3", title: "即時聊天系統", thumbnail: "/placeholder.svg", url: "#" },
  ],
  successCases: [
    {
      id: "1",
      projectTitle: "電商後台系統開發",
      completedAt: "2026-01",
      amount: 85000,
      rating: 5.0,
      review: "非常專業，溝通順暢，準時交付品質優良的成果。在專案過程中主動提出優化建議，超出預期完成工作。",
    },
    {
      id: "2",
      projectTitle: "API 服務重構",
      completedAt: "2025-11",
      amount: 45000,
      rating: 4.8,
      review: "技術能力強，對 API 設計有深入了解，重構後效能提升明顯。",
    },
  ],
};

const mockProjects = [
  { id: "proj-1", title: "電商後台管理系統" },
  { id: "proj-2", title: "社群平台 App" },
];

export default function TalentDetail() {
  const { id } = useParams<{ id: string }>();
  const [isLoading, setIsLoading] = useState(true);
  const [isFavorited, setIsFavorited] = useState(false);
  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const talent = mockTalent;

  useEffect(() => {
    document.title = `${talent.displayName} - TrustCase`;
    const timer = setTimeout(() => setIsLoading(false), 600);
    return () => clearTimeout(timer);
  }, [talent.displayName]);

  const rank = rankConfig[talent.rankTier] || rankConfig.iron;

  const handleToggleFavorite = () => {
    setIsFavorited(!isFavorited);
    toast({
      title: isFavorited ? "已取消收藏" : "已加入收藏",
    });
  };

  const handleSubmitInvite = (projectId: string, message: string) => {
    toast({
      title: "邀請已送出",
      description: `已成功邀請 ${talent.displayName} 投標`,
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
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              {/* Profile Header */}
              <Card>
                <CardContent className="p-6">
                  <div className="flex flex-col sm:flex-row gap-6">
                    {/* Avatar */}
                    <div className="relative flex-shrink-0">
                      <div className="w-24 h-24 rounded-full bg-primary-100 flex items-center justify-center">
                        <span className="text-3xl font-bold text-primary-600">
                          {talent.displayName[0]}
                        </span>
                      </div>
                      {talent.isAvailable && (
                        <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-success rounded-full border-2 border-white" />
                      )}
                    </div>

                    {/* Info */}
                    <div className="flex-1">
                      <div className="flex items-start justify-between gap-4 mb-2">
                        <div>
                          <h1 className="text-h2 text-gray-900">{talent.displayName}</h1>
                          <p className="text-body-lg text-gray-600">{roleLabels[talent.role]}</p>
                        </div>
                        <Badge className={cn("hidden sm:flex", rank.bgColor, rank.color)}>
                          {rank.label}
                        </Badge>
                      </div>

                      <div className="flex flex-wrap items-center gap-4 text-body-sm text-gray-500 mb-4">
                        <span className="flex items-center gap-1">
                          <MapPin className="w-4 h-4" />
                          {talent.location}
                        </span>
                        {talent.isAvailable ? (
                          <span className="flex items-center gap-1 text-success">
                            <span className="w-2 h-2 bg-success rounded-full" />
                            目前可接案
                          </span>
                        ) : (
                          <span className="text-gray-400">目前忙碌</span>
                        )}
                        <span className="flex items-center gap-1">
                          <Globe className="w-4 h-4" />
                          {talent.timezone}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 mb-4 sm:hidden">
                        <Badge className={cn(rank.bgColor, rank.color)}>
                          {rank.label} · Rating {talent.rankRating}
                        </Badge>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex flex-wrap gap-3">
                        <Button
                          variant="outline"
                          onClick={handleToggleFavorite}
                          className={cn(isFavorited && "text-red-500 border-red-200")}
                        >
                          <Heart className={cn("w-4 h-4 mr-2", isFavorited && "fill-red-500")} />
                          {isFavorited ? "已收藏" : "收藏"}
                        </Button>
                        <Button onClick={() => setInviteModalOpen(true)}>
                          邀請投標
                        </Button>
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
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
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
                    <div className="text-center p-4 bg-gray-50 rounded-lg">
                      <Star className="w-6 h-6 text-warning mx-auto mb-2" />
                      <p className="text-h3 text-gray-900">{talent.averageRating}</p>
                      <p className="text-caption text-gray-500">平均評分</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* About */}
              <Card>
                <CardHeader>
                  <CardTitle>關於我</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-body text-gray-700 whitespace-pre-line">{talent.bio}</p>
                </CardContent>
              </Card>

              {/* Skills */}
              <Card>
                <CardHeader>
                  <CardTitle>專業技能</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {talent.skills.map((skill) => (
                      <Badge key={skill} variant="secondary" className="text-body-sm">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Portfolio */}
              <Card>
                <CardHeader>
                  <CardTitle>作品集</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    {talent.portfolio.map((item) => (
                      <a
                        key={item.id}
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group relative aspect-video bg-gray-100 rounded-lg overflow-hidden hover:ring-2 hover:ring-primary transition-all"
                      >
                        <img
                          src={item.thumbnail}
                          alt={item.title}
                          className="w-full h-full object-cover"
                        />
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

              {/* Success Cases */}
              <Card>
                <CardHeader>
                  <CardTitle>成功案例</CardTitle>
                </CardHeader>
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
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Service Info */}
              <Card>
                <CardHeader>
                  <CardTitle>服務資訊</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <p className="text-caption text-gray-500 mb-1">時薪範圍</p>
                    <p className="text-body font-medium text-gray-900">
                      NT$ {talent.hourlyRate.min.toLocaleString()} - {talent.hourlyRate.max.toLocaleString()}
                    </p>
                  </div>
                  <Separator />
                  <div>
                    <p className="text-caption text-gray-500 mb-1">專案預算起</p>
                    <p className="text-body font-medium text-gray-900">
                      NT$ {talent.minProjectBudget.toLocaleString()}
                    </p>
                  </div>
                  <Separator />
                  <div>
                    <p className="text-caption text-gray-500 mb-2">可接案類型</p>
                    <div className="flex flex-wrap gap-1.5">
                      {talent.serviceTypes.map((type) => (
                        <Badge key={type} variant="outline" className="text-caption">
                          {type}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  <Separator />
                  <div>
                    <p className="text-caption text-gray-500 mb-1">工作時區</p>
                    <p className="text-body font-medium text-gray-900">{talent.timezone}</p>
                  </div>
                </CardContent>
              </Card>

              {/* CTA Card */}
              <Card className="bg-primary-50 border-primary-200">
                <CardContent className="p-6 text-center">
                  <h3 className="text-h4 text-gray-900 mb-2">對這位人才有興趣？</h3>
                  <p className="text-body-sm text-gray-600 mb-4">
                    邀請他來為你的專案提案
                  </p>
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

      {/* Invite Modal */}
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
