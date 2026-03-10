import { useState, useEffect } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ProfileLayoutAuth } from "@/components/profile/ProfileLayoutAuth";
import { useAuth } from "@/hooks/useAuth";
import { useSupabase } from "@/hooks/useSupabase";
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
import type { ProfileVisibility, ContactVisibility } from "@/types/profile";

export default function ProfileSettings() {
  // 2. 在元件的最上方呼叫 Hook
  const supabase = useSupabase();
  const { user, profile, isLoading: authLoading } = useAuth(true);

  const {
    isLoading: settingsLoading,
    isSaving,
    settings,
    fetchSettings,
    handleSaveNotifications,
    handleSavePrivacy,
    handleChangePassword
  } = useSettings(profile?.id);

  // 判定是否為接案者 (用於過濾標籤)
  const isFreelancer = profile?.role === 'freelancer';

  // 模擬登入裝置數據 (對應 image_bdc29e.png)
  const [sessions] = useState([
    { id: "1", device: "Chrome on MacOS", location: "台北, 台灣", isCurrent: true, lastActive: "目前登入" },
    { id: "2", device: "Safari on iPhone", location: "台北, 台灣", isCurrent: false, lastActive: "2 小時前" },
  ]);

  useEffect(() => {
    if (profile?.id) {
      fetchSettings();
    }
  }, [profile?.id, fetchSettings]);

  if (authLoading || settingsLoading) {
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
        <TabsList className="mb-6 bg-gray-100/50 p-1">
          <TabsTrigger value="notifications" className="flex items-center gap-2"><Bell size={16} /> 通知</TabsTrigger>
          <TabsTrigger value="security" className="flex items-center gap-2"><Shield size={16} /> 安全</TabsTrigger>
          <TabsTrigger value="privacy" className="flex items-center gap-2"><Eye size={16} /> 隱私</TabsTrigger>
          {isFreelancer && (
            <TabsTrigger value="visibility" className="flex items-center gap-2"><Users size={16} /> 可見度</TabsTrigger>
          )}
        </TabsList>

        {/* --- 通知設定 (對應 image_bdc2bd.png) --- */}
        <TabsContent value="notifications" className="space-y-8 animate-in fade-in-50">
          <div className="space-y-6">
            <h3 className="text-xl font-semibold text-gray-900">Email 通知</h3>
            <div className="space-y-4">
              <label className="flex items-center gap-3 cursor-pointer group">
                <Checkbox checked={settings.emailNewMessage} onCheckedChange={(c) => settings.setEmailNewMessage(c === true)} />
                <span className="text-sm font-medium text-gray-700">收到新訊息</span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer group">
                <Checkbox checked={settings.emailNewBid} onCheckedChange={(c) => settings.setEmailNewBid(c === true)} />
                <span className="text-sm font-medium text-gray-700">收到投標</span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer group">
                <Checkbox checked={settings.emailPayment} onCheckedChange={(c) => settings.setEmailPayment(c === true)} />
                <span className="text-sm font-medium text-gray-700">付款/收款</span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer group">
                <Checkbox checked={settings.emailDailyDigest} onCheckedChange={(c) => settings.setEmailDailyDigest(c === true)} />
                <span className="text-sm font-medium text-gray-700">每週摘要</span>
              </label>
            </div>
          </div>

          <div className="space-y-6">
            <h3 className="text-xl font-semibold text-gray-900">推播通知</h3>
            <div className="space-y-4">
              <label className="flex items-center gap-3 cursor-pointer group">
                <Checkbox checked={settings.desktopNotifications} onCheckedChange={(c) => settings.setDesktopNotifications(c === true)} />
                <span className="text-sm font-medium text-gray-700">桌面通知</span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer group">
                <Checkbox checked={settings.soundEnabled} onCheckedChange={(c) => settings.setSoundEnabled(c === true)} />
                <span className="text-sm font-medium text-gray-700">聲音提示</span>
              </label>
            </div>
          </div>
          <Button onClick={handleSaveNotifications} disabled={isSaving} className="px-8">儲存設定</Button>
        </TabsContent>

        {/* --- 安全設定 (對應 image_bdc2a3.png & image_bdc29e.png) --- */}
        <TabsContent value="security" className="space-y-6 animate-in fade-in-50">
          <Card className="border-none shadow-none bg-transparent">
            <CardHeader className="px-0 pt-0">
              <CardTitle className="text-xl">變更密碼</CardTitle>
            </CardHeader>
            <CardContent className="px-0 space-y-4">
              <div className="grid gap-2">
                <Label htmlFor="current">目前密碼</Label>
                <Input id="current" type="password" value={settings.currentPassword} onChange={(e) => settings.setCurrentPassword(e.target.value)} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="new">新密碼</Label>
                <Input id="new" type="password" value={settings.newPassword} onChange={(e) => settings.setNewPassword(e.target.value)} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="confirm">確認密碼</Label>
                <Input id="confirm" type="password" value={settings.confirmPassword} onChange={(e) => settings.setConfirmPassword(e.target.value)} />
              </div>
              <Button onClick={handleChangePassword} disabled={isSaving}>變更密碼</Button>
            </CardContent>
          </Card>

          <div className="border-t pt-8 space-y-4">
            <h3 className="text-xl font-semibold">兩步驟驗證</h3>
            <div className="flex items-center justify-between bg-white p-4 rounded-xl border border-gray-100">
              <p className="text-sm text-gray-500">狀態：未啟用</p>
              <Button variant="outline" size="sm">啟用兩步驟驗證</Button>
            </div>
          </div>

          <div className="border-t pt-8 space-y-4">
            <h3 className="text-xl font-semibold">登入裝置</h3>
            <div className="space-y-3">
              {sessions.map((s) => (
                <div key={s.id} className="flex items-center justify-between p-4 bg-gray-50/80 rounded-xl border border-transparent hover:border-gray-200 transition-all">
                  <div className="flex items-center gap-4">
                    {s.device.includes("iPhone") ? <Smartphone size={20} className="text-gray-400" /> : <Monitor size={20} className="text-gray-400" />}
                    <div>
                      <p className="text-sm font-semibold text-gray-900">{s.device}</p>
                      <p className="text-xs text-gray-500">{s.location}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-xs text-gray-400">{s.lastActive}</span>
                    {s.isCurrent ? <Badge variant="secondary">目前</Badge> : <Button variant="ghost" size="sm" className="text-gray-600 hover:text-red-600">登出</Button>}
                  </div>
                </div>
              ))}
              <Button variant="outline" className="w-full mt-4 border-dashed py-6 text-gray-500 hover:text-red-600">
                <LogOut size={16} className="mr-2" /> 登出所有其他裝置
              </Button>
            </div>
          </div>
        </TabsContent>

        {/* --- 隱私設定 (對應 image_bdc284.png) --- */}
        <TabsContent value="privacy" className="space-y-8 animate-in fade-in-50">
          <div className="space-y-4">
            <Label className="text-lg font-semibold">個人資料可見度</Label>
            <RadioGroup value={settings.profileVisibility} onValueChange={(v) => settings.setProfileVisibility(v as ProfileVisibility)} className="space-y-3">
              <div className="flex items-center space-x-3"><RadioGroupItem value="public" id="p-pub" /><Label htmlFor="p-pub" className="font-normal">公開（所有人可見）</Label></div>
              <div className="flex items-center space-x-3"><RadioGroupItem value="members_only" id="p-mem" /><Label htmlFor="p-mem" className="font-normal">僅限會員</Label></div>
              <div className="flex items-center space-x-3"><RadioGroupItem value="clients_only" id="p-cli" /><Label htmlFor="p-cli" className="font-normal">僅限成交對象</Label></div>
            </RadioGroup>
          </div>

          <div className="space-y-4 border-t pt-8">
            <Label className="text-lg font-semibold">聯絡資訊可見度</Label>
            <RadioGroup value={settings.contactVisibility} onValueChange={(v) => settings.setContactVisibility(v as ContactVisibility)} className="space-y-3">
              <div className="flex items-center space-x-3"><RadioGroupItem value="clients_only" id="c-auth" /><Label htmlFor="c-auth" className="font-normal">僅限成交案主/接案者</Label></div>
              <div className="flex items-center space-x-3"><RadioGroupItem value="on_share" id="c-priv" /><Label htmlFor="c-priv" className="font-normal">僅限我主動分享</Label></div>
            </RadioGroup>
          </div>

          <div className="space-y-4 border-t pt-8">
            <Label className="text-lg font-semibold">搜尋引擎</Label>
            <label className="flex items-center gap-3 cursor-pointer group">
              <Checkbox checked={settings.allowSearchIndexing} onCheckedChange={(c) => settings.setAllowSearchIndexing(c === true)} />
              <span className="text-sm font-medium text-gray-700">允許搜尋引擎索引我的個人頁面</span>
            </label>
          </div>
          <Button onClick={handleSavePrivacy} disabled={isSaving} className="px-8 mt-6">儲存設定</Button>
        </TabsContent>

        {/* --- 可見度設定 (僅 Freelancer, 對應 image_bdc27f.png) --- */}
        {isFreelancer && (
          <TabsContent value="visibility" className="space-y-8 animate-in fade-in-50">
            <div className="space-y-6">
              <h3 className="text-xl font-semibold text-gray-900">在排行榜顯示</h3>
              <label className="flex items-center gap-3 cursor-pointer group">
                <Checkbox checked={settings.showInLeaderboard} onCheckedChange={(c) => settings.setShowInLeaderboard(c === true)} />
                <span className="text-sm font-medium text-gray-700">顯示在全站排行榜</span>
              </label>
            </div>
            <div className="space-y-6 border-t pt-8">
              <h3 className="text-xl font-semibold text-gray-900">在人才庫顯示</h3>
              <label className="flex items-center gap-3 cursor-pointer group">
                <Checkbox checked={settings.showInTalentPool} onCheckedChange={(c) => settings.setShowInTalentPool(c === true)} />
                <span className="text-sm font-medium text-gray-700">在人才搜尋結果中顯示</span>
              </label>
              <p className="text-xs text-gray-500 ml-7 -mt-4">（暫停接案期間可暫時隱藏）</p>
            </div>
            <Button onClick={handleSavePrivacy} disabled={isSaving} className="px-8">儲存設定</Button>
          </TabsContent>
        )}
      </Tabs>
    </ProfileLayoutAuth>
  );
}