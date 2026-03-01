import { useEffect } from "react";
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
import { useProfileEdit } from "@/hooks/useProfileEdit";

export default function ProfileEdit() {
  // 2. 在元件的最上方呼叫 Hook
  const supabase = useSupabase();
  const { user, profile, isLoading: authLoading } = useAuth(true);

  const {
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
  } = useProfileEdit(profile?.id, profile?.role);

  useEffect(() => {
    if (profile?.id) {
      console.log("🔥 目前登入的 User ID:", profile.id);
      fetchProfileData();
    }
  }, [profile?.id, fetchProfileData]);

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
            isFreelancer={profile?.role === "freelancer"}
            // roleOptions={roleOptions}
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