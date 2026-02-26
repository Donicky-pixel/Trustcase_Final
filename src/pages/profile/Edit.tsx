import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ProfileLayoutAuth } from "@/components/profile/ProfileLayoutAuth";
import { BasicInfoTab } from "@/components/profile/edit/BasicInfoTab";
import { SkillsTab } from "@/components/profile/edit/SkillsTab";
import { PortfolioTab } from "@/components/profile/edit/PortfolioTab";
import { ServiceInfoTab } from "@/components/profile/edit/ServiceInfoTab";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import type { 
  ExtendedProfile, 
  UserSkill, 
  PortfolioItem, 
  ServiceSettings,
  ExperienceLevel,
  FreelancerRole 
} from "@/types/profile";

const BACKEND_URL = "/api/v1";

export default function ProfileEdit() {
  const { user, profile, isLoading: authLoading } = useAuth(true);
  const navigate = useNavigate();
  
  const [extendedProfile, setExtendedProfile] = useState<ExtendedProfile | null>(null);
  // 修改 state 結構以存儲職業 ID
  const [freelancerProfile, setFreelancerProfile] = useState<{ role: FreelancerRole; skill_id?: string } | null>(null);
  const [skills, setSkills] = useState<UserSkill[]>([]);
  const [portfolioItems, setPortfolioItems] = useState<PortfolioItem[]>([]);
  const [serviceSettings, setServiceSettings] = useState<ServiceSettings | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [roleOptions, setRoleOptions] = useState<{ id: number; name: string }[]>([]);
  
  useEffect(() => {

    if (user?.id) {
      console.log("🔥 目前登入的 User ID:", user.id);
      fetchProfileData();
    }
  }, [user?.id]

);

useEffect(() => {
  const fetchRoleOptions = async () => {
    try {
      const res = await fetch(`/api/v1/skills?category=professional_role`);
      if (res.ok) {
        const data = await res.json();
        setRoleOptions(data.map((s: any) => ({ id: s.id, name: s.name.trim() })));
      }
    } catch (err) {
      console.error("抓取專業角色失敗:", err);
    }
  };
  fetchRoleOptions();
}, []);


  // 1. 抓取資料
const fetchProfileData = async () => {
  if (!user?.id) return;
  setIsLoading(true);

  try {
    const [profileRes, skillsRes, portfolioRes] = await Promise.all([
      fetch(`${BACKEND_URL}/users/${user.id}`),
      fetch(`${BACKEND_URL}/user_skills/${user.id}`),
      fetch(`${BACKEND_URL}/user_portfolio_items/${user.id}`),
      fetch(`${BACKEND_URL}/skills`)
    ]);

    if (profileRes.ok) {
      setExtendedProfile(await profileRes.json());
    }

    if (skillsRes.ok) {
      const rawSkills = await skillsRes.json();
      console.log("📦 rawSkills:", rawSkills);

      const formattedSkills = rawSkills.map((item: any) => ({
        id: item.id,
        skill_id: item.skill_id,
        category: item.skills?.category || "未分類",
        skill_name: item.skills?.name || "未知技能"
      }));

      console.log("🎯 formattedSkills:", formattedSkills);
      setSkills(formattedSkills);

      const currentRole = formattedSkills.find((s: any) => s.category === "professional_role");
      console.log("👔 currentRole:", currentRole);

      if (currentRole) {
        setFreelancerProfile({
          role: currentRole.skill_name as FreelancerRole,
          skill_id: currentRole.skill_id
        });
      } else {
        setFreelancerProfile(null);
      }
    } else {
      console.log("❌ skillsRes 失敗, status:", skillsRes.status);
    }

    if (portfolioRes.ok) {
      setPortfolioItems(await portfolioRes.json());
    }

    if (profile?.role === "freelancer") {
      const settingsRes = await fetch(`${BACKEND_URL}/settings/service/${user.id}`);
      if (settingsRes.ok) {
        setServiceSettings(await settingsRes.json());
      }
    }

  } catch (error) {
    console.error("抓取資料失敗:", error);
    toast.error("無法載入個人資料");
  } finally {
    setIsLoading(false);
  }
};

  // 2. 更新基本資料 (包含職業 ID 更新)
  const handleSaveBasicInfo = async (data: any) => {
  if (!user?.id) return;
  setIsSaving(true);

  try {
    const { freelancer_role, ...profileData } = data;

    // A. 更新基本 Profile
    const response = await fetch(`${BACKEND_URL}/users/${user.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(profileData),
    });
    if (!response.ok) throw new Error("基本資料更新失敗");

    // B. 更新職業角色：先從技能列表查出對應的 skill_id
    if (freelancer_role) {
      // 從已載入的 skills 中找出對應職業的 skill_id
      const matchedSkill = skills.find(
        (s) => s.category === "professional_role" && s.skill_name === freelancer_role
      );

      // 如果找不到（例如是新選的職業），就先查 API
      let skillId = matchedSkill?.skill_id;

      if (!skillId) {
        const skillsRes = await fetch(`${BACKEND_URL}/skills?category=professional_role`);
        if (skillsRes.ok) {
          const allRoleSkills = await skillsRes.json();
          const found = allRoleSkills.find((s: any) => s.name === freelancer_role);
          skillId = found?.id;
        }
      }

      if (!skillId) throw new Error(`找不到職業「${freelancer_role}」對應的 skill_id`);

      const roleResponse = await fetch(`${BACKEND_URL}/users/${user.id}/role`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ skill_id: skillId }), // ← 傳 skill_id
      });
      if (!roleResponse.ok) throw new Error("職業更新失敗");
    }

    toast.success("基本資料與職業已更新");
    fetchProfileData();
  } catch (error) {
    console.error("Error saving basic info:", error);
    toast.error(error instanceof Error ? error.message : "儲存失敗，請稍後再試");
  } finally {
    setIsSaving(false);
  }
};

  // 3. 技能管理 (新增)
 const handleAddSkill = async (category: string, skillName: string) => {
  if (!user?.id) return;

  // 先樂觀更新 UI
  const tempId = `temp-${Date.now()}`;
  const optimisticSkill: UserSkill = {
    id: tempId,
    skill_id: "",
    category,
    skill_name: skillName,
  };
  setSkills((prev) => [...prev, optimisticSkill]);

  try {
    const response = await fetch(`${BACKEND_URL}/user_skills`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        user_id: user.id,
        skill_name: skillName,
        category,
      }),
    });
    if (!response.ok) throw new Error("新增技能失敗");

    // 成功後用真實資料取代 tempId
    const newSkill = await response.json();
    setSkills((prev) =>
      prev.map((s) =>
        s.id === tempId
          ? { ...s, id: newSkill.id, skill_id: newSkill.skill_id }
          : s
      )
    );
  } catch (error) {
    // 失敗就回滾
    setSkills((prev) => prev.filter((s) => s.id !== tempId));
    toast.error("新增技能失敗");
  }
};

  // 4. 技能管理 (移除)
  const handleRemoveSkill = async (skillId: string) => {
    try {
      const response = await fetch(`${BACKEND_URL}/user_skills/${skillId}`, { method: "DELETE" });
      if (!response.ok) throw new Error("移除失敗");
      setSkills(skills.filter((s) => s.id !== skillId));
      toast.success("技能已移除");
    } catch (error) {
      toast.error("移除技能失敗");
    }
  };

  // 5. 更新經驗年資
  const handleUpdateExperience = async (level: ExperienceLevel) => {
    if (!user?.id) return;
    setIsSaving(true);
    try {
      const response = await fetch(`${BACKEND_URL}/settings/service/${user.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ experience_level: level }),
      });
      if (!response.ok) throw new Error("更新年資失敗");
      toast.success("經驗年資已更新");
      fetchProfileData();
    } catch (error) {
      toast.error("更新失敗");
    } finally {
      setIsSaving(false);
    }
  };

  // 6. 作品集管理
  const handleAddPortfolioItem = async (item: any) => {
    if (!user?.id) return;
    setIsSaving(true);
    try {
      const payload = { user_id: user.id, ...item, technologies: Array.isArray(item.technologies) ? item.technologies : [] };
      const response = await fetch(`${BACKEND_URL}/user_portfolio_items`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      if (!response.ok) throw new Error("新增作品失敗");
      toast.success("作品已新增");
      fetchProfileData();
    } catch (error) {
      toast.error("新增作品失敗");
    } finally {
      setIsSaving(false);
    }
  };

  const handleUpdatePortfolioItem = async (id: string, item: any) => {
    setIsSaving(true);
    try {
      const response = await fetch(`${BACKEND_URL}/user_portfolio_items/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(item) });
      if (!response.ok) throw new Error("更新失敗");
      toast.success("作品已更新");
      fetchProfileData();
    } catch (error) {
      toast.error("更新失敗");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeletePortfolioItem = async (id: string) => {
    if (!confirm("確定要刪除這個作品嗎？")) return;
    try {
      const response = await fetch(`${BACKEND_URL}/user_portfolio_items/${id}`, { method: "DELETE" });
      if (!response.ok) throw new Error("刪除失敗");
      setPortfolioItems(portfolioItems.filter((p) => p.id !== id));
      toast.success("作品已刪除");
    } catch (error) {
      toast.error("刪除失敗");
    }
  };

  // 9. 服務設定儲存
  const handleSaveServiceSettings = async (data: any) => {
    if (!user?.id) return;
    setIsSaving(true);
    try {
      const response = await fetch(`${BACKEND_URL}/settings/service/${user.id}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
      if (!response.ok) throw new Error("儲存失敗");
      toast.success("服務資訊已更新");
      fetchProfileData();
    } catch (error) {
      toast.error("儲存失敗");
    } finally {
      setIsSaving(false);
    }
  };

  if (authLoading || isLoading) {
    return (
      <ProfileLayoutAuth title="個人資料編輯">
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 text-primary animate-spin" />
        </div>
      </ProfileLayoutAuth>
    );
  }

  return (
    <ProfileLayoutAuth title="個人資料編輯">
      <Tabs defaultValue="basic" className="w-full">
        <TabsList className="mb-6">
          <TabsTrigger value="basic">基本資料</TabsTrigger>
          {profile?.role === "freelancer" && (
            <>
              <TabsTrigger value="skills">技能專長</TabsTrigger>
              <TabsTrigger value="portfolio">作品集</TabsTrigger>
              <TabsTrigger value="service">服務資訊</TabsTrigger>
            </>
          )}
        </TabsList>

        <TabsContent value="basic">
          <BasicInfoTab
            profile={extendedProfile}
            // 💡 這裡改傳入目前的 role 作為預設職業
            freelancerRole={freelancerProfile?.role || null}
            isFreelancer={profile?.role === "freelancer"} 
            roleOptions={roleOptions}
            onSave={handleSaveBasicInfo}
            isSaving={isSaving}
          />
        </TabsContent>

        {profile?.role === "freelancer" && (
          <>
            <TabsContent value="skills">
              <SkillsTab
                skills={skills}
                experienceLevel={serviceSettings?.experience_level || null}
                onAddSkill={handleAddSkill}
                onRemoveSkill={handleRemoveSkill}
                onUpdateExperience={handleUpdateExperience}
                isSaving={isSaving}
              />
            </TabsContent>

            <TabsContent value="portfolio">
              <PortfolioTab
                items={portfolioItems}
                onAdd={handleAddPortfolioItem}
                onUpdate={handleUpdatePortfolioItem}
                onDelete={handleDeletePortfolioItem}
                isSaving={isSaving}
              />
            </TabsContent>

            <TabsContent value="service">
              <ServiceInfoTab
                settings={serviceSettings}
                onSave={handleSaveServiceSettings}
                isSaving={isSaving}
              />
            </TabsContent>
          </>
        )}
      </Tabs>
    </ProfileLayoutAuth>
  );
}