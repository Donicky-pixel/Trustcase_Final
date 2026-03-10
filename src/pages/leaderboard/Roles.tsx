import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { LeaderboardLayout } from "@/components/leaderboard/LeaderboardLayout";
import { LeaderboardTabs } from "@/components/leaderboard/LeaderboardTabs";
import { RoleFilter, FreelancerRole, roleLabels } from "@/components/leaderboard/RoleFilter";
import { LeaderboardTable } from "@/components/leaderboard/LeaderboardTable";
import { YourRanking } from "@/components/leaderboard/YourRanking";
import { HowRankingWorks } from "@/components/leaderboard/HowRankingWorks";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Clock, Briefcase } from "lucide-react";
import { Link } from "react-router-dom";
import { RankTier } from "@/components/leaderboard/RankBadge";

interface RoleUser {
  id: string;
  position: number;
  name: string;
  rank: RankTier;
  points: number;
  onTimeRate: number;
  completedProjects: number;
  skills: string[];
}

// Mock data with skills
const mockRoleUsers: Record<FreelancerRole | "all", RoleUser[]> = {
  all: [],
  frontend: [
    { id: "1", position: 1, name: "Alice Chen", rank: "diamond" as RankTier, points: 3820, onTimeRate: 98, completedProjects: 67, skills: ["React", "Vue", "TypeScript"] },
    { id: "2", position: 2, name: "Bob Wang", rank: "platinum" as RankTier, points: 3620, onTimeRate: 96, completedProjects: 52, skills: ["Angular", "RxJS", "Next.js"] },
    { id: "3", position: 3, name: "Carol Lin", rank: "platinum" as RankTier, points: 3480, onTimeRate: 94, completedProjects: 45, skills: ["React", "Tailwind", "Figma"] },
    { id: "4", position: 4, name: "David Wu", rank: "gold" as RankTier, points: 3350, onTimeRate: 93, completedProjects: 38, skills: ["Vue", "Nuxt", "Sass"] },
    { id: "5", position: 5, name: "Emma Liu", rank: "gold" as RankTier, points: 3200, onTimeRate: 91, completedProjects: 32, skills: ["React", "Redux", "Jest"] },
  ],
  backend: [
    { id: "1", position: 1, name: "Frank Huang", rank: "master" as RankTier, points: 4100, onTimeRate: 99, completedProjects: 78, skills: ["Node.js", "Python", "PostgreSQL"] },
    { id: "2", position: 2, name: "Grace Lee", rank: "diamond" as RankTier, points: 3750, onTimeRate: 97, completedProjects: 62, skills: ["Java", "Spring", "MySQL"] },
    { id: "3", position: 3, name: "Henry Tsai", rank: "platinum" as RankTier, points: 3520, onTimeRate: 95, completedProjects: 48, skills: ["Go", "Kubernetes", "Redis"] },
  ],
  fullstack: [
    { id: "1", position: 1, name: "Ivy Chang", rank: "diamond" as RankTier, points: 3680, onTimeRate: 96, completedProjects: 55, skills: ["React", "Node.js", "MongoDB"] },
    { id: "2", position: 2, name: "Jack Yang", rank: "platinum" as RankTier, points: 3450, onTimeRate: 94, completedProjects: 42, skills: ["Vue", "Python", "PostgreSQL"] },
  ],
  ui_ux: [
    { id: "1", position: 1, name: "Kelly Chen", rank: "diamond" as RankTier, points: 3720, onTimeRate: 98, completedProjects: 60, skills: ["Figma", "Sketch", "Adobe XD"] },
    { id: "2", position: 2, name: "Leo Wang", rank: "platinum" as RankTier, points: 3400, onTimeRate: 95, completedProjects: 45, skills: ["UI Design", "Prototyping", "User Research"] },
  ],
  pm: [],
  devops: [
    { id: "1", position: 1, name: "Mike Lin", rank: "platinum" as RankTier, points: 3580, onTimeRate: 97, completedProjects: 35, skills: ["AWS", "Docker", "Terraform"] },
  ],
  qa: [],
};

export default function LeaderboardRoles() {
  const [searchParams, setSearchParams] = useSearchParams();
  const roleParam = searchParams.get("role") as FreelancerRole | "all" | null;
  const [selectedRole, setSelectedRole] = useState<FreelancerRole | "all">(roleParam || "frontend");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    document.title = "角色排行榜 - TrustCase";
    const timer = setTimeout(() => setIsLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  const handleRoleChange = (role: FreelancerRole | "all") => {
    setSelectedRole(role);
    if (role === "all") {
      searchParams.delete("role");
    } else {
      searchParams.set("role", role);
    }
    setSearchParams(searchParams);
    setIsLoading(true);
    setTimeout(() => setIsLoading(false), 400);
  };

  const currentUsers = selectedRole === "all" 
    ? Object.values(mockRoleUsers).flat().slice(0, 10)
    : mockRoleUsers[selectedRole] || [];

  const roleTitle = selectedRole === "all" 
    ? "全部角色" 
    : `${roleLabels[selectedRole]}`;

  return (
    <LeaderboardLayout>
      <LeaderboardTabs />
      
      <div className="container-tight py-8">
        {/* Role Filter */}
        <div className="mb-8">
          <RoleFilter selectedRole={selectedRole} onRoleChange={handleRoleChange} />
        </div>

        {/* Role Title */}
        <h2 className="text-xl font-semibold text-foreground mb-6">
          「{roleTitle}」排行榜
        </h2>

        {isLoading ? (
          <Card>
            <CardContent className="pt-6">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="flex items-center gap-4 py-3">
                  <Skeleton className="h-4 w-8" />
                  <Skeleton className="h-8 w-8 rounded-full" />
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-4 w-20" />
                  <Skeleton className="h-4 w-16 ml-auto" />
                </div>
              ))}
            </CardContent>
          </Card>
        ) : currentUsers.length === 0 ? (
          /* Empty State */
          <Card className="bg-muted/30">
            <CardContent className="py-12 text-center">
              <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                <Briefcase className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-2">
                暫無足夠數據
              </h3>
              <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                此角色類別尚未累積足夠的交付數據。成為第一個登上榜單的人！
              </p>
              <Button asChild>
                <Link to="/projects/browse">立即接案</Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <>
            {/* Leaderboard Table */}
            <Card className="mb-8">
              <CardContent className="pt-6">
                <LeaderboardTable users={currentUsers} showSkills />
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
