import { useState, useEffect } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ProfileLayoutAuth } from "@/components/profile/ProfileLayoutAuth";
import { useAuth } from "@/hooks/useAuth";
// 1. 替換 import (刪除舊的 supabase，引入新的 useSupabase)
import { useSupabase } from "@/hooks/useSupabase";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  Bell,
  Shield,
  Eye,
  Users,
  Loader2,
  Monitor,
  Smartphone,
  LogOut,
} from "lucide-react";
import type { 
  PrivacySettings, 
  SecuritySettings, 
  ProfileVisibility,
  ContactVisibility 
} from "@/types/profile";
import { profileVisibilityLabels, contactVisibilityLabels } from "@/types/profile";

export default function ProfileSettings() {
  // 2. 在元件的最上方呼叫 Hook
  const supabase = useSupabase();

  const { user, isLoading: authLoading } = useAuth(true);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // Notification settings (from existing notification_settings table)
  const [emailNewMessage, setEmailNewMessage] = useState(true);
  const [emailNewBid, setEmailNewBid] = useState(true);
  const [emailPayment, setEmailPayment] = useState(true);
  const [emailDailyDigest, setEmailDailyDigest] = useState(false);
  const [desktopNotifications, setDesktopNotifications] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);

  // Security settings
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Privacy settings
  const [profileVisibility, setProfileVisibility] = useState<ProfileVisibility>("public");
  const [contactVisibility, setContactVisibility] = useState<ContactVisibility>("clients_only");
  const [allowSearchIndexing, setAllowSearchIndexing] = useState(false);

  // Visibility settings
  const [showInLeaderboard, setShowInLeaderboard] = useState(true);
  const [showInTalentPool, setShowInTalentPool] = useState(true);

  // Mock login sessions
  const [sessions] = useState([
    { id: "1", device: "Chrome on MacOS", location: "台北, 台灣", isCurrent: true, lastActive: "目前登入" },
    { id: "2", device: "Safari on iPhone", location: "台北, 台灣", isCurrent: false, lastActive: "2 小時前" },
  ]);

  useEffect(() => {
    if (user?.id) {
      fetchSettings();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, supabase]);

  const fetchSettings = async () => {
    if (!user?.id) return;
    setIsLoading(true);

    try {
      // Fetch notification settings
      const { data: notifData } = await supabase
        .from("notification_settings")
        .select("*")
        .eq("user_id", user.id)
        .single();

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
        .single();

      if (privacyData) {
        setProfileVisibility((privacyData.profile_visibility as ProfileVisibility) || "public");
        setContactVisibility((privacyData.contact_visibility as ContactVisibility) || "clients_only");
        setAllowSearchIndexing(privacyData.allow_search_indexing ?? false);
        setShowInLeaderboard(privacyData.show_in_leaderboard ?? true);
        setShowInTalentPool(privacyData.show_in_talent_pool ?? true);
      }

      // Fetch security settings
      const { data: securityData } = await supabase
        .from("security_settings")
        .select("*")
        .eq("user_id", user.id)
        .single();

      if (securityData) {
        setTwoFactorEnabled(securityData.two_factor_enabled ?? false);
      }
    } catch (error) {
      // Settings may not exist yet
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

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (newPassword !== confirmPassword) {
      toast.error("新密碼與確認密碼不符");
      return;
    }

    setIsSaving(true);

    try {
      // 注意：如果您完全切換到 Clerk，這裡更改密碼的邏輯可能需要改用 Clerk 的 API
      // 目前保留 supabase 寫法，但後續可能需要評估
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (error) throw error;
      
      toast.success("密碼已更新");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (error: any) {
      console.error("Error changing password:", error);
      toast.error(error.message || "密碼更新失敗");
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

        {/* Notifications Tab */}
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

        {/* Security Tab */}
        <TabsContent value="security" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>變更密碼</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleChangePassword} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="currentPassword">目前密碼</Label>
                  <Input
                    id="currentPassword"
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="newPassword">新密碼</Label>
                  <Input
                    id="newPassword"
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">確認密碼</Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                  />
                </div>
                <Button type="submit" disabled={isSaving}>
                  {isSaving ? "處理中..." : "變更密碼"}
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>兩步驟驗證</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">
                    狀態：{twoFactorEnabled ? "已啟用" : "未啟用"}
                  </p>
                </div>
                <Button variant="outline">
                  {twoFactorEnabled ? "關閉" : "啟用"}兩步驟驗證
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>登入裝置</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {sessions.map((session) => (
                <div
                  key={session.id}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    {session.device.includes("iPhone") ? (
                      <Smartphone size={20} className="text-gray-400" />
                    ) : (
                      <Monitor size={20} className="text-gray-400" />
                    )}
                    <div>
                      <p className="text-sm font-medium">{session.device}</p>
                      <p className="text-xs text-gray-500">{session.location}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-gray-500">
                      {session.lastActive}
                    </span>
                    {!session.isCurrent && (
                      <Button variant="ghost" size="sm">
                        登出
                      </Button>
                    )}
                    {session.isCurrent && (
                      <Badge variant="secondary">目前</Badge>
                    )}
                  </div>
                </div>
              ))}
              <Button variant="outline" className="w-full mt-4">
                <LogOut size={16} className="mr-2" />
                登出所有其他裝置
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Privacy Tab */}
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

        {/* Visibility Tab */}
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