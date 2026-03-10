import { useEffect, useState } from "react";
import { MessagesLayoutAuth } from "@/components/messages/MessagesLayoutAuth";
import { NotificationSettingsForm } from "@/components/messages/NotificationSettingsForm";
import { NotificationSettings } from "@/types/messages";
import { settingsApi } from "@/api/settings.api";
import { useToast } from "@/hooks/use-toast";

const defaultSettings: NotificationSettings = {
  emailNewMessage: true,
  emailNewBid: true,
  emailPayment: true,
  emailDailyDigest: false,
  desktopNotifications: true,
  soundEnabled: true,
  notificationFrequency: "instant",
};

export default function MessagesSettings() {
  const { toast } = useToast();
  const [initialSettings, setInitialSettings] = useState<NotificationSettings>(defaultSettings);

  useEffect(() => {
    document.title = "通知設定 - TrustCase";
    const loadSettings = async () => {
      try {
        const data = await settingsApi.getNotificationSettings();
        if (data && typeof data === "object") {
          setInitialSettings({ ...defaultSettings, ...data });
        }
      } catch {
        // Use defaults if API fails
      }
    };
    loadSettings();
  }, []);

  const handleSave = async (settings: NotificationSettings) => {
    try {
      await settingsApi.updateNotificationSettings(settings);
      toast({ title: "設定已儲存" });
    } catch (err: any) {
      console.error("Save notification settings failed:", err);
      toast({ title: "儲存失敗", description: err?.message || "請稍後再試", variant: "destructive" });
    }
  };

  return (
    <MessagesLayoutAuth>
      <div className="border border-gray-200 rounded-lg bg-background">
        <NotificationSettingsForm
          initialSettings={initialSettings}
          onSave={handleSave}
        />
      </div>
    </MessagesLayoutAuth>
  );
}
