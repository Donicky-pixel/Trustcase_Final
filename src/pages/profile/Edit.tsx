import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ProfileLayoutAuth } from "@/components/profile/ProfileLayoutAuth";
import { BasicInfoTab } from "@/components/profile/edit/BasicInfoTab";
import { SkillsTab } from "@/components/profile/edit/SkillsTab";
import { PortfolioTab } from "@/components/profile/edit/PortfolioTab";
import { ServiceInfoTab } from "@/components/profile/edit/ServiceInfoTab";
import { useAuth } from "@/hooks/useAuth";
// 1. 替換 import (刪除舊的 supabase，引入新的 useSupabase)
import { useSupabase } from "@/hooks/useSupabase";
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

export default function ProfileEdit() {
  // 2. 在元件的最上方呼叫 Hook
  const supabase = useSupabase();

  const { user, profile, isLoading: authLoading } = useAuth(true);
  const navigate = useNavigate();
  
  const [extendedProfile, setExtendedProfile] = useState<ExtendedProfile | null>(null);
  const [freelancerProfile, setFreelancerProfile] = useState<{ role: FreelancerRole } | null>(null);
  const [skills, setSkills] = useState<UserSkill[]>([]);
  const [portfolioItems, setPortfolioItems] = useState<PortfolioItem[]>([]);
  const [serviceSettings, setServiceSettings] = useState<ServiceSettings | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (user?.id) {
      fetchProfileData();
    }
  }, [user?.id, supabase]); // 將 supabase 加入 dependency array

  const fetchProfileData = async () => {
    if (!user?.id) return;
    setIsLoading(true);

    try {
      // Fetch extended profile
      const { data: profileData } = await supabase
        .from("profiles")
        .select("*")
        .eq("user_id", user.id)
        .single();

      if (profileData) {
        setExtendedProfile(profileData as unknown as ExtendedProfile);
      }

      // Fetch freelancer profile if user is freelancer
      if (profile?.role === "freelancer") {
        const { data: freelancerData } = await supabase
          .from("freelancer_profiles")
          .select("role")
          .eq("user_id", user.id)
          .single();
        
        if (freelancerData) {
          setFreelancerProfile(freelancerData);
        }
      }

      // Fetch skills
      const { data: skillsData } = await supabase
        .from("user_skills")
        .select("*")
        .eq("user_id", user.id);

      if (skillsData) {
        setSkills(skillsData as unknown as UserSkill[]);
      }

      // Fetch portfolio items
      const { data: portfolioData } = await supabase
        .from("portfolio_items")
        .select("*")
        .eq("user_id", user.id)
        .order("order_index");

      if (portfolioData) {
        setPortfolioItems(portfolioData as unknown as PortfolioItem[]);
      }

      // Fetch service settings (for freelancers)
      if (profile?.role === "freelancer") {
        const { data: settingsData } = await supabase
          .from("service_settings")
          .select("*")
          .eq("user_id", user.id)
          .single();

        if (settingsData) {
          setServiceSettings(settingsData as unknown as ServiceSettings);
        }
      }
    } catch (error) {
      console.error("Error fetching profile data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveBasicInfo = async (data: Partial<ExtendedProfile> & { freelancer_role?: FreelancerRole }) => {
    if (!user?.id) return;
    setIsSaving(true);

    try {
      const { freelancer_role, ...profileData } = data;

      // Update profile
      const { error: profileError } = await supabase
        .from("profiles")
        .update(profileData)
        .eq("user_id", user.id);

      if (profileError) throw profileError;

      // Update freelancer role if applicable
      if (freelancer_role && profile?.role === "freelancer") {
        const { error: freelancerError } = await supabase
          .from("freelancer_profiles")
          .update({ role: freelancer_role })
          .eq("user_id", user.id);

        if (freelancerError) throw freelancerError;
      }

      toast.success("基本資料已更新");
      fetchProfileData();
    } catch (error) {
      console.error("Error saving basic info:", error);
      toast.error("儲存失敗，請稍後再試");
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddSkill = async (category: string, skillName: string) => {
    if (!user?.id) return;
    
    try {
      const { data, error } = await supabase
        .from("user_skills")
        .insert({
          user_id: user.id,
          category,
          skill_name: skillName,
        })
        .select()
        .single();

      if (error) throw error;
      if (data) {
        setSkills([...skills, data as unknown as UserSkill]);
        toast.success("技能已新增");
      }
    } catch (error) {
      console.error("Error adding skill:", error);
      toast.error("新增技能失敗");
    }
  };

  const handleRemoveSkill = async (skillId: string) => {
    try {
      const { error } = await supabase
        .from("user_skills")
        .delete()
        .eq("id", skillId);

      if (error) throw error;
      setSkills(skills.filter((s) => s.id !== skillId));
      toast.success("技能已移除");
    } catch (error) {
      console.error("Error removing skill:", error);
      toast.error("移除技能失敗");
    }
  };

  const handleUpdateExperience = async (level: ExperienceLevel) => {
    if (!user?.id) return;
    
    try {
      const { error } = await supabase
        .from("profiles")
        .update({ experience_level: level })
        .eq("user_id", user.id);

      if (error) throw error;
      toast.success("經驗年資已更新");
    } catch (error) {
      console.error("Error updating experience:", error);
      toast.error("更新失敗");
    }
  };

  const handleAddPortfolioItem = async (
    item: Omit<PortfolioItem, "id" | "user_id" | "created_at" | "updated_at">
  ) => {
    if (!user?.id) return;
    setIsSaving(true);

    try {
      const { data, error } = await supabase
        .from("portfolio_items")
        .insert({
          user_id: user.id,
          ...item,
        })
        .select()
        .single();

      if (error) throw error;
      if (data) {
        setPortfolioItems([...portfolioItems, data as unknown as PortfolioItem]);
        toast.success("作品已新增");
      }
    } catch (error) {
      console.error("Error adding portfolio item:", error);
      toast.error("新增作品失敗");
    } finally {
      setIsSaving(false);
    }
  };

  const handleUpdatePortfolioItem = async (id: string, item: Partial<PortfolioItem>) => {
    setIsSaving(true);

    try {
      const { error } = await supabase
        .from("portfolio_items")
        .update(item)
        .eq("id", id);

      if (error) throw error;
      setPortfolioItems(
        portfolioItems.map((p) => (p.id === id ? { ...p, ...item } : p))
      );
      toast.success("作品已更新");
    } catch (error) {
      console.error("Error updating portfolio item:", error);
      toast.error("更新作品失敗");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeletePortfolioItem = async (id: string) => {
    try {
      const { error } = await supabase
        .from("portfolio_items")
        .delete()
        .eq("id", id);

      if (error) throw error;
      setPortfolioItems(portfolioItems.filter((p) => p.id !== id));
      toast.success("作品已刪除");
    } catch (error) {
      console.error("Error deleting portfolio item:", error);
      toast.error("刪除作品失敗");
    }
  };

  const handleSaveServiceSettings = async (data: Partial<ServiceSettings>) => {
    if (!user?.id) return;
    setIsSaving(true);

    try {
      if (serviceSettings) {
        // Update existing
        const { error } = await supabase
          .from("service_settings")
          .update(data)
          .eq("user_id", user.id);

        if (error) throw error;
      } else {
        // Create new
        const { error } = await supabase
          .from("service_settings")
          .insert({
            user_id: user.id,
            ...data,
          });

        if (error) throw error;
      }

      toast.success("服務資訊已更新");
      fetchProfileData();
    } catch (error) {
      console.error("Error saving service settings:", error);
      toast.error("儲存失敗，請稍後再試");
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
            freelancerRole={freelancerProfile?.role || null}
            onSave={handleSaveBasicInfo}
            isSaving={isSaving}
          />
        </TabsContent>

        {profile?.role === "freelancer" && (
          <>
            <TabsContent value="skills">
              <SkillsTab
                skills={skills}
                experienceLevel={extendedProfile?.experience_level || null}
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