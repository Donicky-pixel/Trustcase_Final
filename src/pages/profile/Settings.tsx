import { useState, useEffect } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ProfileLayoutAuth } from "@/components/profile/ProfileLayoutAuth";
import { useAuth } from "@/hooks/useAuth";
// 1. 替換 import (刪除舊的 supabase，引入新的 useSupabase)
import { useSupabase } from "@/hooks/useSupabase";
import { toast } from "sonner";
import { useSettings } from "@/hooks/useSettings";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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
  const { user, profile, isLoading: authLoading } = useAuth(true);

  const {
    isLoading,
    isSaving,
    settings,
    fetchSettings,
    handleSaveNotifications,
    handleSavePrivacy,
    handleChangePassword
  } = useSettings(profile?.id);

  // Mock login sessions
  const [sessions] = useState([
    { id: "1", device: "Chrome on MacOS", location: "台北, 台灣", isCurrent: true, lastActive: "目前登入" },
    { id: "2", device: "Safari on iPhone", location: "台北, 台灣", isCurrent: false, lastActive: "2 小時前" },
  ]);

  useEffect(() => {
    if (profile?.id) {
      fetchSettings();
    }
  }, [profile?.id, fetchSettings]);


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
                  checked={settings.emailNewMessage}
                  onCheckedChange={(c) => settings.setEmailNewMessage(c === true)}
                />
                <span className="text-sm">收到新訊息</span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer">
                <Checkbox
                  checked={settings.emailNewBid}
                  onCheckedChange={(c) => settings.setEmailNewBid(c === true)}
                />
                <span className="text-sm">收到投標</span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer">
                <Checkbox
                  checked={settings.emailPayment}
                  onCheckedChange={(c) => settings.setEmailPayment(c === true)}
                />
                <span className="text-sm">付款/收款</span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer">
                <Checkbox
                  checked={settings.emailDailyDigest}
                  onCheckedChange={(c) => settings.setEmailDailyDigest(c === true)}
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
                  checked={settings.desktopNotifications}
                  onCheckedChange={(c) => settings.setDesktopNotifications(c === true)}
                />
                <span className="text-sm">桌面通知</span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer">
                <Checkbox
                  checked={settings.soundEnabled}
                  onCheckedChange={(c) => settings.setSoundEnabled(c === true)}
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
                    value={settings.currentPassword}
                    onChange={(e) => settings.setCurrentPassword(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="newPassword">新密碼</Label>
                  <Input
                    id="newPassword"
                    type="password"
                    value={settings.newPassword}
                    onChange={(e) => settings.setNewPassword(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">確認密碼</Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    value={settings.confirmPassword}
                    onChange={(e) => settings.setConfirmPassword(e.target.value)}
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
                    狀態：{settings.twoFactorEnabled ? "已啟用" : "未啟用"}
                  </p>
                </div>
                <Button variant="outline">
                  {settings.twoFactorEnabled ? "關閉" : "啟用"}兩步驟驗證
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
              value={settings.profileVisibility}
              onValueChange={(v) => settings.setProfileVisibility(v as ProfileVisibility)}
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
              value={settings.contactVisibility}
              onValueChange={(v) => settings.setContactVisibility(v as ContactVisibility)}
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
                checked={settings.allowSearchIndexing}
                onCheckedChange={(c) => settings.setAllowSearchIndexing(c === true)}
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
                  checked={settings.showInLeaderboard}
                  onCheckedChange={(c) => settings.setShowInLeaderboard(c === true)}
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
                  checked={settings.showInTalentPool}
                  onCheckedChange={(c) => settings.setShowInTalentPool(c === true)}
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