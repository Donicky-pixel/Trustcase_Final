import { useState } from "react";
import { Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { toast } from "@/hooks/use-toast";
import { NotificationSettings } from "@/types/messages";

interface NotificationSettingsFormProps {
  initialSettings: NotificationSettings;
  onSave: (settings: NotificationSettings) => void;
}

export function NotificationSettingsForm({
  initialSettings,
  onSave,
}: NotificationSettingsFormProps) {
  const [settings, setSettings] = useState<NotificationSettings>(initialSettings);
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await onSave(settings);
      toast({
        title: "設定已儲存",
        description: "通知設定已成功更新",
      });
    } catch (error) {
      toast({
        title: "儲存失敗",
        description: "請稍後再試",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="flex-1 bg-background p-6 max-w-2xl">
      <h2 className="text-lg font-semibold mb-6">通知設定</h2>

      {/* Email Notifications */}
      <div className="space-y-4">
        <h3 className="font-medium text-gray-900">Email 通知</h3>
        <div className="space-y-3">
          <div className="flex items-center space-x-2">
            <Checkbox
              id="emailNewMessage"
              checked={settings.emailNewMessage}
              onCheckedChange={(checked) =>
                setSettings({ ...settings, emailNewMessage: checked === true })
              }
            />
            <Label htmlFor="emailNewMessage">收到新訊息時發送 Email</Label>
          </div>
          <div className="flex items-center space-x-2">
            <Checkbox
              id="emailNewBid"
              checked={settings.emailNewBid}
              onCheckedChange={(checked) =>
                setSettings({ ...settings, emailNewBid: checked === true })
              }
            />
            <Label htmlFor="emailNewBid">收到投標時發送 Email</Label>
          </div>
          <div className="flex items-center space-x-2">
            <Checkbox
              id="emailPayment"
              checked={settings.emailPayment}
              onCheckedChange={(checked) =>
                setSettings({ ...settings, emailPayment: checked === true })
              }
            />
            <Label htmlFor="emailPayment">付款/收款時發送 Email</Label>
          </div>
          <div className="flex items-center space-x-2">
            <Checkbox
              id="emailDailyDigest"
              checked={settings.emailDailyDigest}
              onCheckedChange={(checked) =>
                setSettings({ ...settings, emailDailyDigest: checked === true })
              }
            />
            <Label htmlFor="emailDailyDigest">每日摘要</Label>
          </div>
        </div>
      </div>

      <Separator className="my-6" />

      {/* In-App Notifications */}
      <div className="space-y-4">
        <h3 className="font-medium text-gray-900">站內通知</h3>
        <div className="space-y-3">
          <div className="flex items-center space-x-2">
            <Checkbox
              id="desktopNotifications"
              checked={settings.desktopNotifications}
              onCheckedChange={(checked) =>
                setSettings({ ...settings, desktopNotifications: checked === true })
              }
            />
            <Label htmlFor="desktopNotifications">桌面通知</Label>
          </div>
          <div className="flex items-center space-x-2">
            <Checkbox
              id="soundEnabled"
              checked={settings.soundEnabled}
              onCheckedChange={(checked) =>
                setSettings({ ...settings, soundEnabled: checked === true })
              }
            />
            <Label htmlFor="soundEnabled">聲音提示</Label>
          </div>
        </div>
      </div>

      <Separator className="my-6" />

      {/* Notification Frequency */}
      <div className="space-y-4">
        <h3 className="font-medium text-gray-900">通知頻率</h3>
        <RadioGroup
          value={settings.notificationFrequency}
          onValueChange={(value) =>
            setSettings({
              ...settings,
              notificationFrequency: value as NotificationSettings["notificationFrequency"],
            })
          }
        >
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="instant" id="instant" />
            <Label htmlFor="instant">即時</Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="hourly" id="hourly" />
            <Label htmlFor="hourly">每小時彙總</Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="daily" id="daily" />
            <Label htmlFor="daily">每日彙總</Label>
          </div>
        </RadioGroup>
      </div>

      <Separator className="my-6" />

      <Button onClick={handleSave} disabled={isSaving}>
        <Save className="h-4 w-4 mr-2" />
        {isSaving ? "儲存中..." : "儲存設定"}
      </Button>
    </div>
  );
}
