import { useState, useEffect } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ProfileLayoutAuth } from "@/components/profile/ProfileLayoutAuth";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Bell,
  Shield,
  Eye,
  Users,
  Loader2,
} from "lucide-react";
import type {
  ProfileVisibility,
  ContactVisibility
} from "@/types/profile";
import { profileVisibilityLabels, contactVisibilityLabels } from "@/types/profile";

export default function ProfileSettings() {
  const { user, isLoading: authLoading } = useAuth(true);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // Notification settings
  const [emailNewMessage, setEmailNewMessage] = useState(true);
  const [emailNewBid, setEmailNewBid] = useState(true);
  const [emailPayment, setEmailPayment] = useState(true);
  const [emailDailyDigest, setEmailDailyDigest] = useState(false);
  const [desktopNotifications, setDesktopNotifications] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);

  // Privacy settings
  const [profileVisibility, setProfileVisibility] = useState<ProfileVisibility>("public");
  const [contactVisibility, setContactVisibility] = useState<ContactVisibility>("clients_only");
  const [allowSearchIndexing, setAllowSearchIndexing] = useState(false);

  // Visibility settings
  const [showInLeaderboard, setShowInLeaderboard] = useState(true);
  const [showInTalentPool, setShowInTalentPool] = useState(true);

  useEffect(() => {
    if (user?.id) {
      fetchSettings();
    }
  }, [user?.id]);

  const fetchSettings = async () => {
    if (!user?.id) return;
    setIsLoading(true);

    try {
      // Fetch notification settings
      const { data: notifData } = await supabase
        .from("notification_settings")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();

      if (notifData) {
        setEmailNewMessage(notifData.email_new_message ?? true);
        setEmailNewBid(notifData.email_new_bid ?? true);
        setEmailPayment(notifData.email_payment ?? true);
        setEmailDailyDigest(notifData.email_daily_digest ?? false);
        setDesktopNotifications(notifData.desktop_notifications ?? true);
        setSoundEnabled(notifData.sound_enabled ?? true);
      }

      // Fetch privacy settings
      const { data: privacyData } = await supabase
        .from("privacy_settings")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();

      if (privacyData) {
        setProfileVisibility((privacyData.profile_visibility as ProfileVisibility) || "public");
        setContactVisibility((privacyData.contact_visibility as ContactVisibility) || "clients_only");
        setAllowSearchIndexing(privacyData.allow_search_indexing ?? false);
        setShowInLeaderboard(privacyData.show_in_leaderboard ?? true);
        setShowInTalentPool(privacyData.show_in_talent_pool ?? true);
      }
    } catch (error) {
      console.error("Error fetching settings:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveNotifications = async () => {
    if (!user?.id) return;
    setIsSaving(true);

    try {
      const { error } = await supabase
        .from("notification_settings")
        .upsert({
          user_id: user.id,
          email_new_message: emailNewMessage,
          email_new_bid: emailNewBid,
          email_payment: emailPayment,
          email_daily_digest: emailDailyDigest,
          desktop_notifications: desktopNotifications,
          sound_enabled: soundEnabled,
        });

      if (error) throw error;
      toast.success("通知設定已儲存");
    } catch (error) {
      console.error("Error saving notification settings:", error);
      toast.error("儲存失敗");
    } finally {
      setIsSaving(false);
    }
  };

  const handleSavePrivacy = async () => {
    if (!user?.id) return;
    setIsSaving(true);

    try {
      const { error } = await supabase
        .from("privacy_settings")
        .upsert({
          user_id: user.id,
          profile_visibility: profileVisibility,
          contact_visibility: contactVisibility,
          allow_search_indexing: allowSearchIndexing,
          show_in_leaderboard: showInLeaderboard,
          show_in_talent_pool: showInTalentPool,
        });

      if (error) throw error;
      toast.success("隱私設定已儲存");
    } catch (error) {
      console.error("Error saving privacy settings:", error);
      toast.error("儲存失敗");
    } finally {
      setIsSaving(false);
    }
  };

  if (authLoading || isLoading) {
    return (
      <ProfileLayoutAuth title="設定">
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 text-primary animate-spin" />
        </div>
      </ProfileLayoutAuth>
    );
  }

  return (
    <ProfileLayoutAuth title="設定">
      <Tabs defaultValue="notifications" className="w-full">
        <TabsList className="mb-6">
          <TabsTrigger value="notifications" className="flex items-center gap-2">
            <Bell size={16} />
            通知
          </TabsTrigger>
          <TabsTrigger value="security" className="flex items-center gap-2">
            <Shield size={16} />
            安全
          </TabsTrigger>
          <TabsTrigger value="privacy" className="flex items-center gap-2">
            <Eye size={16} />
            隱私
          </TabsTrigger>
          <TabsTrigger value="visibility" className="flex items-center gap-2">
            <Users size={16} />
            可見度
          </TabsTrigger>
        </TabsList>

        <TabsContent value="notifications" className="space-y-6">
          <div className="space-y-4">
            <h3 className="font-medium text-gray-900">Email 通知</h3>
            <div className="space-y-3">
              <label className="flex items-center gap-3 cursor-pointer">
                <Checkbox
                  checked={emailNewMessage}
                  onCheckedChange={(c) => setEmailNewMessage(c === true)}
                />
                <span className="text-sm">收到新訊息</span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer">
                <Checkbox
                  checked={emailNewBid}
                  onCheckedChange={(c) => setEmailNewBid(c === true)}
                />
                <span className="text-sm">收到投標</span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer">
                <Checkbox
                  checked={emailPayment}
                  onCheckedChange={(c) => setEmailPayment(c === true)}
                />
                <span className="text-sm">付款/收款</span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer">
                <Checkbox
                  checked={emailDailyDigest}
                  onCheckedChange={(c) => setEmailDailyDigest(c === true)}
                />
                <span className="text-sm">每週摘要</span>
              </label>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="font-medium text-gray-900">推播通知</h3>
            <div className="space-y-3">
              <label className="flex items-center gap-3 cursor-pointer">
                <Checkbox
                  checked={desktopNotifications}
                  onCheckedChange={(c) => setDesktopNotifications(c === true)}
                />
                <span className="text-sm">桌面通知</span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer">
                <Checkbox
                  checked={soundEnabled}
                  onCheckedChange={(c) => setSoundEnabled(c === true)}
                />
                <span className="text-sm">聲音提示</span>
              </label>
            </div>
          </div>

          <Button onClick={handleSaveNotifications} disabled={isSaving}>
            {isSaving ? "儲存中..." : "儲存設定"}
          </Button>
        </TabsContent>

        <TabsContent value="security" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>帳號安全</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-gray-600">
                您的帳號安全與密碼設定現在由 Clerk 統一管理。您可以點擊下方按鈕來管理您的密碼、兩步驟驗證以及登入裝置。
              </p>
              <Button asChild>
                <a href="https://accounts.clerk.com/user" target="_blank" rel="noopener noreferrer">
                  開啟帳號管理
                </a>
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="privacy" className="space-y-6">
          <div className="space-y-4">
            <Label>個人資料可見度</Label>
            <RadioGroup
              value={profileVisibility}
              onValueChange={(v) => setProfileVisibility(v as ProfileVisibility)}
              className="space-y-2"
            >
              {Object.entries(profileVisibilityLabels).map(([value, label]) => (
                <div key={value} className="flex items-center space-x-2">
                  <RadioGroupItem value={value} id={`profile-${value}`} />
                  <Label htmlFor={`profile-${value}`} className="font-normal cursor-pointer">
                    {label}
                  </Label>
                </div>
              ))}
            </RadioGroup>
          </div>

          <div className="space-y-4">
            <Label>聯絡資訊可見度</Label>
            <RadioGroup
              value={contactVisibility}
              onValueChange={(v) => setContactVisibility(v as ContactVisibility)}
              className="space-y-2"
            >
              {Object.entries(contactVisibilityLabels).map(([value, label]) => (
                <div key={value} className="flex items-center space-x-2">
                  <RadioGroupItem value={value} id={`contact-${value}`} />
                  <Label htmlFor={`contact-${value}`} className="font-normal cursor-pointer">
                    {label}
                  </Label>
                </div>
              ))}
            </RadioGroup>
          </div>

          <div className="space-y-4">
            <Label>搜尋引擎</Label>
            <label className="flex items-center gap-3 cursor-pointer">
              <Checkbox
                checked={allowSearchIndexing}
                onCheckedChange={(c) => setAllowSearchIndexing(c === true)}
              />
              <span className="text-sm">允許搜尋引擎索引我的個人頁面</span>
            </label>
          </div>

          <Button onClick={handleSavePrivacy} disabled={isSaving}>
            {isSaving ? "儲存中..." : "儲存設定"}
          </Button>
        </TabsContent>

        <TabsContent value="visibility" className="space-y-6">
          <div className="space-y-4">
            <h3 className="font-medium text-gray-900">在排行榜顯示</h3>
            <div className="space-y-3">
              <label className="flex items-center gap-3 cursor-pointer">
                <Checkbox
                  checked={showInLeaderboard}
                  onCheckedChange={(c) => setShowInLeaderboard(c === true)}
                />
                <span className="text-sm">顯示在全站排行榜</span>
              </label>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="font-medium text-gray-900">在人才庫顯示</h3>
            <div className="space-y-3">
              <label className="flex items-center gap-3 cursor-pointer">
                <Checkbox
                  checked={showInTalentPool}
                  onCheckedChange={(c) => setShowInTalentPool(c === true)}
                />
                <span className="text-sm">在人才搜尋結果中顯示</span>
              </label>
              <p className="text-xs text-gray-500 ml-6">
                （暫停接案期間可暫時隱藏）
              </p>
            </div>
          </div>

          <Button onClick={handleSavePrivacy} disabled={isSaving}>
            {isSaving ? "儲存中..." : "儲存設定"}
          </Button>
        </TabsContent>
      </Tabs>
    </ProfileLayoutAuth>
  );
}
