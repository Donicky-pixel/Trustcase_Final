import { useState, useEffect } from "react";
import { ProfileLayoutAuth } from "@/components/profile/ProfileLayoutAuth";
import { useAuth } from "@/hooks/useAuth";
// 1. 替換 import
import { useSupabase } from "@/hooks/useSupabase";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Loader2, TrendingUp, TrendingDown, Target } from "lucide-react";
import {
  rankTierLabels,
  rankTierEmojis,
  calculatePointsToNextTier,
  getNextRankTier
} from "@/types/profile";
import type { RankTier, FreelancerRole } from "@/types/profile";
import { freelancerRoleLabels } from "@/types/profile";

interface RankEntry {
  rank: number;
  name: string;
  avatar: string | null;
  tier: RankTier;
  points: number;
  change: number;
  isMe: boolean;
}

export default function ProfileLeaderboard() {
  // 2. 在元件的最上方呼叫 Hook
  const supabase = useSupabase();
  const { user, profile, isLoading: authLoading } = useAuth(true);
  const [isLoading, setIsLoading] = useState(true);
  const [globalRank, setGlobalRank] = useState(42);
  const [roleRank, setRoleRank] = useState(15);
  const [freelancerRole, setFreelancerRole] = useState<FreelancerRole>("fullstack");
  const [myTier, setMyTier] = useState<RankTier>("diamond");
  const [myPoints, setMyPoints] = useState(3820);
  const [weeklyChange, setWeeklyChange] = useState(5);
  const [roleWeeklyChange, setRoleWeeklyChange] = useState(2);

  // Mock nearby competitors
  const [nearbyRanks] = useState<RankEntry[]>([
    { rank: 40, name: "Alice", avatar: null, tier: "diamond", points: 3850, change: 30, isMe: false },
    { rank: 41, name: "Bob", avatar: null, tier: "diamond", points: 3830, change: 15, isMe: false },
    { rank: 42, name: "你", avatar: null, tier: "diamond", points: 3820, change: 0, isMe: true },
    { rank: 43, name: "Carol", avatar: null, tier: "diamond", points: 3810, change: -10, isMe: false },
    { rank: 44, name: "David", avatar: null, tier: "diamond", points: 3795, change: -25, isMe: false },
  ]);

  useEffect(() => {
    if (profile?.id && profile?.role === "freelancer") {
      fetchRankData();
    } else if (profile?.id) {
      setIsLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile?.id, profile?.role, supabase]);

  const fetchRankData = async () => {
    if (!profile?.id) return;
    setIsLoading(true);

    try {
      const { data: freelancerData } = await supabase
        .from("freelancer_stats")
        .select("rank_tier, role")
        .eq("user_id", profile.id)
        .maybeSingle();

      if (freelancerData) {
        setMyTier((freelancerData.rank_tier as RankTier) || "iron");
        setFreelancerRole((freelancerData.role as FreelancerRole) || "fullstack");
      }
    } catch (error) {
      console.error("Error fetching rank data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  if (authLoading || isLoading) {
    return (
      <ProfileLayoutAuth title="我的排名">
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 text-primary animate-spin" />
        </div>
      </ProfileLayoutAuth>
    );
  }

  if (profile?.role !== "freelancer") {
    return (
      <ProfileLayoutAuth title="我的排名">
        <div className="text-center py-12 text-gray-500">
          <p>此功能僅對接案者開放</p>
        </div>
      </ProfileLayoutAuth>
    );
  }

  const nextTier = getNextRankTier(myTier);
  const pointsToNext = nextTier ? calculatePointsToNextTier(myTier, myPoints) : 0;
  const pointsToHigherRank = nearbyRanks[0].points - myPoints;

  return (
    <ProfileLayoutAuth title="我的排名">
      <div className="space-y-6">
        {/* Rank Summary */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base text-gray-600">全站排名</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-end gap-2">
                <span className="text-4xl font-bold text-gray-900">#{globalRank}</span>
                {weeklyChange !== 0 && (
                  <span className={`flex items-center gap-1 text-sm ${weeklyChange > 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {weeklyChange > 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                    {weeklyChange > 0 ? '+' : ''}{weeklyChange} 較上週
                  </span>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base text-gray-600">
                角色排名 ({freelancerRoleLabels[freelancerRole]})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-end gap-2">
                <span className="text-4xl font-bold text-gray-900">#{roleRank}</span>
                {roleWeeklyChange !== 0 && (
                  <span className={`flex items-center gap-1 text-sm ${roleWeeklyChange > 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {roleWeeklyChange > 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                    {roleWeeklyChange > 0 ? '+' : ''}{roleWeeklyChange} 較上週
                  </span>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Nearby Competitors */}
        <Card>
          <CardHeader>
            <CardTitle>最近對手</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {nearbyRanks.map((entry) => (
              <div
                key={entry.rank}
                className={`flex items-center justify-between p-3 rounded-lg ${entry.isMe ? 'bg-primary/10 border border-primary/20' : 'bg-gray-50'
                  }`}
              >
                <div className="flex items-center gap-3">
                  <span className="w-8 text-sm font-medium text-gray-500">
                    #{entry.rank}
                  </span>
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={entry.avatar || undefined} />
                    <AvatarFallback className="text-xs">
                      {entry.name.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                  <span className={`font-medium ${entry.isMe ? 'text-primary' : 'text-gray-900'}`}>
                    {entry.isMe ? '你' : `@${entry.name}`}
                  </span>
                </div>

                <div className="flex items-center gap-4">
                  <span className="text-sm">
                    {rankTierEmojis[entry.tier]} {rankTierLabels[entry.tier]} II
                  </span>
                  <span className="text-sm text-gray-600 w-20 text-right">
                    {entry.points.toLocaleString()} RP
                  </span>
                  <span className={`text-sm w-12 text-right ${entry.change > 0 ? 'text-green-600' : entry.change < 0 ? 'text-red-600' : 'text-gray-400'
                    }`}>
                    {entry.change > 0 ? '+' : ''}{entry.change}
                  </span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Goals */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target size={20} />
              目標追蹤
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <span className="text-gray-600">距離 #{globalRank - 2}</span>
              <span className="font-medium text-gray-900">{pointsToHigherRank} 分</span>
            </div>
            {nextTier && (
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <span className="text-gray-600">
                  距離{rankTierLabels[nextTier]} I
                </span>
                <span className="font-medium text-gray-900">{pointsToNext} 分</span>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </ProfileLayoutAuth>
  );
}