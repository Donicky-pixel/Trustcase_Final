import { useState, useCallback } from "react";
import { talentsApi } from "@/api/talents.api";
import { toast } from "sonner";

interface TalentListItem {
    id: string;
    userId: string;
    displayName: string;
    location: string;
    availability: string;
    skills: string[];
    role: string | null;
    onTimeRate: number;
    firstPassRate: number;
    completedProjects: number;
    averageRating: number;
    totalReviews: number;
    isAvailable: boolean;
    rankTier: string;
    avatarUrl?: string;
}

export function useTalents() {
    const [talents, setTalents] = useState<TalentListItem[]>([]);
    const [total, setTotal] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchTalents = useCallback(async (skip: number, limit: number) => {
        setIsLoading(true);
        setError(null);
        try {
            const data = await talentsApi.getTalents(skip, limit);
            console.log("API 回傳總數:", data.total);
            console.log("API 回傳資料:", data.data);
            const mapped: TalentListItem[] = (data.data ?? []).map((u: any) => {
                const stats = u.freelancer_stats ?? {};
                const skills = (u.user_skills ?? [])
                    .map((us: any) => us.skills?.name ?? "")
                    .filter(Boolean);

                const roleSkill = (u.user_skills ?? [])
                    .find((us: any) => us.skills?.category === "professional_role");



                return {
                    id: u.id,
                    userId: u.id,
                    displayName: u.display_name ?? "未命名",
                    location: u.location ?? "",
                    availability: u.service_settings?.availability ?? "",
                    skills,
                    role: roleSkill?.skills?.name ?? null,
                    onTimeRate: stats.on_time_rate ? Math.round(Number(stats.on_time_rate) * 100) : 0,
                    firstPassRate: stats.first_pass_rate ? Math.round(Number(stats.first_pass_rate) * 100) : 0,
                    completedProjects: stats.completed_projects ?? 0,
                    averageRating: u.average_rating ?? 0,
                    totalReviews: u.total_reviews ?? 0,
                    isAvailable: u.service_settings?.availability === "available",
                    rankTier: "iron", // Default logic or fetch from freelancer_profiles if available
                    avatarUrl: u.avatar_url ?? undefined,
                };
            });

            setTalents(mapped);
            setTotal(data.total ?? mapped.length);
        } catch (err: any) {
            setError(err.message || "載入失敗");
        } finally {
            setIsLoading(false);
        }
    }, []);

    return {
        talents,
        total,
        isLoading,
        error,
        fetchTalents
    };
}

export function useTalentDetail(id: string | undefined) {
    const [talent, setTalent] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchTalentDetail = useCallback(async () => {
        if (!id) return;
        setIsLoading(true);
        setError(null);
        try {
            const data = await talentsApi.getTalentDetail(id);

            const stats = data.freelancer_stats ?? {};
            const svc = data.service_settings ?? null;

            const skills = (data.user_skills ?? [])
                .map((us: any) => ({
                    name: us.skills?.name,
                    category: us.skills?.category ?? "framework",
                }))
                .filter((s: any) => s.name);

            const roleSkill = skills.find((s: any) => s.category === "professional_role");

            setTalent({
                id: data.id,
                displayName: data.display_name ?? "未命名",
                avatarUrl: data.avatar_url ?? null,
                bio: data.bio ?? null,
                location: data.location ?? null,
                timezone: data.timezone ?? null,
                onTimeRate: stats.on_time_rate ? Math.round(Number(stats.on_time_rate) * 100) : 0,
                firstPassRate: stats.first_pass_rate ? Math.round(Number(stats.first_pass_rate) * 100) : 0,
                completedProjects: stats.completed_projects ?? 0,
                skills,
                averageRating: data.average_rating ?? null,
                totalReviews: data.total_reviews ?? 0,
                recentRatings: data.recent_ratings ?? [],
                portfolio: data.user_portfolio_items ?? [],
                serviceSettings: svc,
                role: roleSkill?.name ?? null,
            });
        } catch (err: any) {
            setError(err.message || "找不到此人才或載入失敗");
        } finally {
            setIsLoading(false);
        }
    }, [id]);

    return {
        talent,
        isLoading,
        error,
        fetchTalentDetail
    };
}
