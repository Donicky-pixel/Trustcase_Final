import { useState, useCallback } from "react";
import { toast } from "sonner";
import { profileApi } from "@/api/profile.api";
import { settingsApi } from "@/api/settings.api";
import type {
    ExtendedProfile,
    UserSkill,
    PortfolioItem,
    ServiceSettings,
    ExperienceLevel,
    FreelancerRole
} from "@/types/profile";

export function useProfileEdit(userId: string | undefined, role: string | undefined) {
    const [extendedProfile, setExtendedProfile] = useState<ExtendedProfile | null>(null);
    const [freelancerProfile, setFreelancerProfile] = useState<{ role: FreelancerRole; skill_id?: string } | null>(null);
    const [skills, setSkills] = useState<UserSkill[]>([]);
    const [portfolioItems, setPortfolioItems] = useState<PortfolioItem[]>([]);
    const [serviceSettings, setServiceSettings] = useState<ServiceSettings | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [roleOptions, setRoleOptions] = useState<{ id: string; name: string }[]>([]);

    const fetchRoleOptions = useCallback(async () => {
        try {
            const data = await profileApi.getSkills("professional_role");
            setRoleOptions(data.map((s: any) => ({ id: s.id, name: s.name.trim() })));
        } catch (err) {
            console.error("抓取專業角色失敗:", err);
        }
    }, []);

    const fetchProfileData = useCallback(async () => {
        if (!userId) return;
        setIsLoading(true);

        try {
            const [profileRes, skillsRes, portfolioRes] = await Promise.all([
                profileApi.getProfile(userId).catch(() => null),
                profileApi.getUserSkills(userId).catch(() => []),
                profileApi.getUserPortfolio(userId).catch(() => []),
            ]);

            if (profileRes) {
                setExtendedProfile(profileRes);
            }

            if (skillsRes) {
                const rawSkills = skillsRes;
                const formattedSkills = rawSkills.map((item: any) => ({
                    id: item.id,
                    skill_id: item.skill_id,
                    category: item.skills?.category || "未分類",
                    skill_name: item.skills?.name || "未知技能"
                }));

                setSkills(formattedSkills);

                const currentRole = formattedSkills.find((s: any) => s.category === "professional_role");
                if (currentRole) {
                    setFreelancerProfile({
                        role: currentRole.skill_name as FreelancerRole,
                        skill_id: currentRole.skill_id
                    });
                } else {
                    setFreelancerProfile(null);
                }
            }

            if (portfolioRes) {
                setPortfolioItems(portfolioRes);
            }

            if (role === "freelancer") {
<<<<<<< HEAD
                const settingsRes = await settingsApi.getServiceSettings().catch(() => null);
=======
                const settingsRes = await settingsApi.getServiceSettings(userId).catch(() => null);
>>>>>>> origin/trustcase_dev_v2
                if (settingsRes) {
                    setServiceSettings(settingsRes);
                }
            }

            await fetchRoleOptions();
        } catch (error) {
            console.error("抓取資料失敗:", error);
            toast.error("無法載入個人資料");
        } finally {
            setIsLoading(false);
        }
    }, [userId, role, fetchRoleOptions]);

    const handleSaveBasicInfo = async (data: any) => {
        if (!userId) return;
        setIsSaving(true);

        try {
            const { freelancer_role, ...profileData } = data;

            // Update Basic Profile
            await profileApi.updateProfile(userId, profileData);

            // Update Professional Role
            if (freelancer_role) {
                let skillId = skills.find(
                    (s) => s.category === "professional_role" && s.skill_name === freelancer_role
                )?.skill_id;

                if (!skillId) {
                    const allRoleSkills = await profileApi.getSkills("professional_role");
                    const found = allRoleSkills.find((s: any) => s.name === freelancer_role);
                    skillId = found?.id;
                }

                if (!skillId) throw new Error(`找不到職業「${freelancer_role}」對應的技能`);

                await profileApi.updateUserRole(userId, skillId);
            }

            toast.success("基本資料與職業已更新");
            await fetchProfileData();
        } catch (error: any) {
            console.error("Error saving basic info:", error);
            toast.error(error.message || "儲存失敗，請稍後再試");
        } finally {
            setIsSaving(false);
        }
    };

    const handleAddSkill = async (category: string, skillName: string) => {
        if (!userId) return;

        const tempId = `temp-${Date.now()}`;
        const optimisticSkill: UserSkill = {
            id: tempId,
            user_id: userId,
            skill_id: "",
            category: category as any,
            skill_name: skillName,
            created_at: new Date().toISOString()
        };

        setSkills((prev) => [...prev, optimisticSkill]);

        try {
            const newSkill = await profileApi.addSkill({
                user_id: userId,
                skill_name: skillName,
                category,
            });

            setSkills((prev) =>
                prev.map((s) =>
                    s.id === tempId
<<<<<<< HEAD
                        ? {
                            ...s,
                            id: newSkill.id,
                            skill_id: newSkill.skill_id,
                            category: newSkill.skills?.category || s.category,
                            skill_name: newSkill.skills?.name || s.skill_name,
                          }
=======
                        ? { ...s, id: newSkill.id, skill_id: newSkill.skill_id }
>>>>>>> origin/trustcase_dev_v2
                        : s
                )
            );
        } catch (error) {
            setSkills((prev) => prev.filter((s) => s.id !== tempId));
            toast.error("新增技能失敗");
        }
    };

    const handleRemoveSkill = async (skillId: string) => {
        try {
            await profileApi.removeSkill(skillId);
            setSkills(skills.filter((s) => s.id !== skillId));
            toast.success("技能已移除");
        } catch (error) {
            toast.error("移除技能失敗");
        }
    };

    const handleUpdateExperience = async (level: ExperienceLevel) => {
        if (!userId) return;
        setIsSaving(true);
        try {
<<<<<<< HEAD
            await settingsApi.updateServiceSettings({ experience_level: level });
=======
            await settingsApi.updateServiceSettings(userId, { experience_level: level });
>>>>>>> origin/trustcase_dev_v2
            toast.success("經驗年資已更新");
            await fetchProfileData();
        } catch (error) {
            toast.error("更新失敗");
        } finally {
            setIsSaving(false);
        }
    };

    const handleAddPortfolioItem = async (item: any) => {
        if (!userId) return;
        setIsSaving(true);
        try {
            const payload = {
                user_id: userId,
                ...item,
                technologies: Array.isArray(item.technologies) ? item.technologies : []
            };
            await profileApi.addPortfolioItem(payload);
            toast.success("作品已新增");
            await fetchProfileData();
        } catch (error) {
            toast.error("新增作品失敗");
        } finally {
            setIsSaving(false);
        }
    };

    const handleUpdatePortfolioItem = async (id: string, item: any) => {
        setIsSaving(true);
        try {
            await profileApi.updatePortfolioItem(id, item);
            toast.success("作品已更新");
            await fetchProfileData();
        } catch (error) {
            toast.error("更新失敗");
        } finally {
            setIsSaving(false);
        }
    };

    const handleDeletePortfolioItem = async (id: string) => {
        if (!confirm("確定要刪除這個作品嗎？")) return;
        try {
            await profileApi.deletePortfolioItem(id);
            setPortfolioItems(portfolioItems.filter((p) => p.id !== id));
            toast.success("作品已刪除");
        } catch (error) {
            toast.error("刪除失敗");
        }
    };

    const handleSaveServiceSettings = async (data: any) => {
        if (!userId) return;
        setIsSaving(true);
        try {
<<<<<<< HEAD
            await settingsApi.updateServiceSettings(data);
=======
            await settingsApi.updateServiceSettings(userId, data);
>>>>>>> origin/trustcase_dev_v2
            toast.success("服務資訊已更新");
            await fetchProfileData();
        } catch (error) {
            toast.error("儲存失敗");
        } finally {
            setIsSaving(false);
        }
    };

    return {
        extendedProfile,
        freelancerProfile,
        skills,
        portfolioItems,
        serviceSettings,
        roleOptions,
        isLoading,
        isSaving,
        fetchProfileData,
        handleSaveBasicInfo,
        handleAddSkill,
        handleRemoveSkill,
        handleUpdateExperience,
        handleAddPortfolioItem,
        handleUpdatePortfolioItem,
        handleDeletePortfolioItem,
        handleSaveServiceSettings
    };
}
