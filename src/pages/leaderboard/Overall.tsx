import { useEffect, useState } from "react";
import { LeaderboardLayout } from "@/components/leaderboard/LeaderboardLayout";
import { LeaderboardTabs } from "@/components/leaderboard/LeaderboardTabs";
import { TopPodium } from "@/components/leaderboard/TopPodium";
import { LeaderboardTable } from "@/components/leaderboard/LeaderboardTable";
import { YourRanking } from "@/components/leaderboard/YourRanking";
import { HowRankingWorks } from "@/components/leaderboard/HowRankingWorks";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Clock } from "lucide-react";
import { RankTier } from "@/components/leaderboard/RankBadge";

// Mock data
const mockTopUsers = [
  { id: "1", name: "Alice Chen", rank: "grandmaster" as RankTier, points: 4520 },
  { id: "2", name: "Bob Wang", rank: "master" as RankTier, points: 4180 },
  { id: "3", name: "Carol Lin", rank: "diamond" as RankTier, points: 3950 },
];

const mockTableUsers = [
  { id: "4", position: 4, name: "David Wu", rank: "diamond" as RankTier, points: 3820, onTimeRate: 98, completedProjects: 67 },
  { id: "5", position: 5, name: "Emma Liu", rank: "diamond" as RankTier, points: 3750, onTimeRate: 96, completedProjects: 58 },
  { id: "6", position: 6, name: "Frank Huang", rank: "platinum" as RankTier, points: 3680, onTimeRate: 95, completedProjects: 52 },
  { id: "7", position: 7, name: "Grace Lee", rank: "platinum" as RankTier, points: 3620, onTimeRate: 94, completedProjects: 48 },
  { id: "8", position: 8, name: "Henry Tsai", rank: "platinum" as RankTier, points: 3550, onTimeRate: 97, completedProjects: 45 },
  { id: "9", position: 9, name: "Ivy Chang", rank: "gold" as RankTier, points: 3510, onTimeRate: 92, completedProjects: 43 },
  { id: "10", position: 10, name: "Jack Yang", rank: "gold" as RankTier, points: 3480, onTimeRate: 93, completedProjects: 41 },
];

export default function LeaderboardOverall() {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    document.title = "排行榜 - TrustCase";
    const timer = setTimeout(() => setIsLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  return (
    <LeaderboardLayout>
      <LeaderboardTabs />
      
      <div className="container-tight py-8">
        {isLoading ? (
          <div className="space-y-8">
            {/* Skeleton for Top 3 */}
            <div className="flex justify-center gap-8">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex flex-col items-center">
                  <Skeleton className="h-20 w-20 rounded-full" />
                  <Skeleton className="h-4 w-24 mt-3" />
                  <Skeleton className="h-4 w-16 mt-2" />
                </div>
              ))}
            </div>
            {/* Skeleton for Table */}
            <Card>
              <CardContent className="pt-6">
                {[...Array(7)].map((_, i) => (
                  <div key={i} className="flex items-center gap-4 py-3">
                    <Skeleton className="h-4 w-8" />
                    <Skeleton className="h-8 w-8 rounded-full" />
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-4 w-16 ml-auto" />
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        ) : (
          <>
            {/* Top 3 Podium */}
            <TopPodium users={mockTopUsers} />

            {/* Leaderboard Table */}
            <Card className="mb-8">
              <CardContent className="pt-6">
                <LeaderboardTable users={mockTableUsers} />
              </CardContent>
            </Card>

            {/* Your Ranking */}
            <div className="mb-8">
              <YourRanking isLoggedIn={false} />
            </div>

            {/* Update Info */}
            <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground mb-8">
              <Clock className="h-4 w-4" />
              <span>排行榜每日更新一次 · 最後更新：2026-01-30 03:00</span>
            </div>
          </>
        )}
      </div>

      {/* How Ranking Works */}
      <HowRankingWorks />
    </LeaderboardLayout>
  );
}
