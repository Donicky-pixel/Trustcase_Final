import { useState, useEffect } from "react";
import { ProfileLayoutAuth } from "@/components/profile/ProfileLayoutAuth";
import { useAuth } from "@/hooks/useAuth";
// 1. 替換 import
import { useSupabase } from "@/hooks/useSupabase";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Loader2,
  TrendingUp,
  TrendingDown,
  Clock,
  CheckCircle2,
  Star,
  Briefcase,
  ChevronRight
} from "lucide-react";
import {
  rankTierLabels,
  rankTierEmojis,
  calculateRankProgress,
  calculatePointsToNextTier,
  getNextRankTier
} from "@/types/profile";
import type { RankTier } from "@/types/profile";

interface FreelancerStats {
  rank_tier: RankTier;
  on_time_rate: number;
  first_pass_rate: number;
  completed_projects: number;
  average_rating: number;
  total_reviews: number;
}

interface ProjectRecord {
  id: string;
  title: string;
  amount: number;
  status: "in_progress" | "completed";
  created_at: string;
}

export default function ProfileStats() {
  // 2. 在元件的最上方呼叫 Hook
  const supabase = useSupabase();
  const { user, profile, isLoading: authLoading } = useAuth(true);
  const [stats, setStats] = useState<FreelancerStats | null>(null);
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Mock rating points for demo
  const ratingPoints = 3820;

  useEffect(() => {
    if (profile?.id && profile?.role === "freelancer") {
      fetchStats();
    } else if (profile?.id) {
      setIsLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile?.id, profile?.role, supabase]);

  const fetchStats = async () => {
    if (!profile?.id) return;
    setIsLoading(true);

    try {
      const { data: freelancerData } = await supabase
        .from("freelancer_stats")
        .select("*")
        .eq("user_id", profile.id)
        .maybeSingle();

      if (freelancerData) {
        setStats({
          rank_tier: (freelancerData.rank_tier as RankTier) || "iron",
          on_time_rate: freelancerData.on_time_rate || 0,
          first_pass_rate: freelancerData.first_pass_rate || 0,
          completed_projects: freelancerData.completed_projects || 0,
          average_rating: freelancerData.average_rating || 0,
          total_reviews: freelancerData.total_reviews || 0,
        });
      } else {
        // 如果資料庫真的沒有資料，就給預設值（鐵牌、0 戰績）
        setStats({
          rank_tier: "iron",
          on_time_rate: 0,
          first_pass_rate: 0,
          completed_projects: 0,
          average_rating: 0,
          total_reviews: 0,
        });
      }

      // Mock project data
      setProjects([
        {
          id: "1",
          title: "電商後台管理系統",
          amount: 85000,
          status: "in_progress",
          created_at: "2026-01-15",
        },
        {
          id: "2",
          title: "Logo 設計專案",
          amount: 15000,
          status: "completed",
          created_at: "2025-12-20",
        },
        {
          id: "3",
          title: "企業官網開發",
          amount: 60000,
          status: "completed",
          created_at: "2025-11-10",
        },
      ]);
    } catch (error) {
      console.error("Error fetching stats:", error);
    } finally {
      setIsLoading(false);
    }
  };

  if (authLoading || isLoading) {
    return (
      <ProfileLayoutAuth title="我的戰績">
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 text-primary animate-spin" />
        </div>
      </ProfileLayoutAuth>
    );
  }

  if (profile?.role !== "freelancer") {
    return (
      <ProfileLayoutAuth title="我的戰績">
        <div className="text-center py-12 text-gray-500">
          <p>此功能僅對接案者開放</p>
        </div>
      </ProfileLayoutAuth>
    );
  }

  const tier = stats?.rank_tier || "iron";
  const nextTier = getNextRankTier(tier);
  const progress = calculateRankProgress(tier, ratingPoints);
  const pointsToNext = calculatePointsToNextTier(tier, ratingPoints);

  return (
    <ProfileLayoutAuth title="我的戰績">
      <div className="space-y-6">
        {/* Rank Card */}
        <Card className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
          <CardContent className="pt-6">
            <div className="text-center">
              <span className="text-4xl">{rankTierEmojis[tier]}</span>
              <h2 className="text-2xl font-bold text-gray-900 mt-2">
                {rankTierLabels[tier]} II
              </h2>
              <p className="text-gray-600">Rating: {ratingPoints.toLocaleString()}</p>
              {nextTier && (
                <div className="mt-4 max-w-md mx-auto">
                  <div className="flex justify-between text-sm text-gray-500 mb-1">
                    <span>距離{rankTierLabels[nextTier]} I 還需 {pointsToNext} 分</span>
                    <span>{progress}%</span>
                  </div>
                  <Progress value={progress} className="h-2" />
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="pt-4">
              <div className="flex items-center gap-2 text-gray-500 mb-2">
                <Clock size={16} />
                <span className="text-sm">準時率</span>
              </div>
              <p className="text-2xl font-bold text-gray-900">
                {stats?.on_time_rate || 0}%
              </p>
              <div className="flex items-center gap-1 text-xs text-green-600 mt-1">
                <TrendingUp size={12} />
                +2% 較上月
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-4">
              <div className="flex items-center gap-2 text-gray-500 mb-2">
                <CheckCircle2 size={16} />
                <span className="text-sm">一次驗收率</span>
              </div>
              <p className="text-2xl font-bold text-gray-900">
                {stats?.first_pass_rate || 0}%
              </p>
              <div className="flex items-center gap-1 text-xs text-red-600 mt-1">
                <TrendingDown size={12} />
                -1% 較上月
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-4">
              <div className="flex items-center gap-2 text-gray-500 mb-2">
                <Briefcase size={16} />
                <span className="text-sm">完成專案</span>
              </div>
              <p className="text-2xl font-bold text-gray-900">
                {stats?.completed_projects || 0}
              </p>
              <p className="text-xs text-gray-500 mt-1">
                +3 本月
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-4">
              <div className="flex items-center gap-2 text-gray-500 mb-2">
                <Star size={16} />
                <span className="text-sm">平均評分</span>
              </div>
              <p className="text-2xl font-bold text-gray-900">
                {stats?.average_rating || 0}
              </p>
              <p className="text-xs text-gray-500 mt-1">
                {stats?.total_reviews || 0} 則評價
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Project History */}
        <Card>
          <CardHeader>
            <CardTitle>案件紀錄</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {projects.map((project) => (
              <div
                key={project.id}
                className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
              >
                <div>
                  <h4 className="font-medium text-gray-900">{project.title}</h4>
                  <p className="text-sm text-gray-500">
                    {project.created_at} · NT$ {project.amount.toLocaleString()}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <Badge
                    variant={project.status === "completed" ? "default" : "secondary"}
                  >
                    {project.status === "completed" ? "已完成" : "進行中"}
                  </Badge>
                  <ChevronRight size={16} className="text-gray-400" />
                </div>
              </div>
            ))}

            <Button variant="outline" className="w-full">
              查看更多
            </Button>
          </CardContent>
        </Card>
      </div>
    </ProfileLayoutAuth>
  );
}