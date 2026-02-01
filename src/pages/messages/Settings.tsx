import { useEffect } from "react";
import { MessagesLayoutAuth } from "@/components/messages/MessagesLayoutAuth";
import { NotificationSettingsForm } from "@/components/messages/NotificationSettingsForm";
import { NotificationSettings } from "@/types/messages";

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
  useEffect(() => {
    document.title = "通知設定 - TrustCase";
  }, []);

  const handleSave = async (settings: NotificationSettings) => {
    // In real app, save to database
    console.log("Saving settings:", settings);
    await new Promise((resolve) => setTimeout(resolve, 500));
  };

  return (
    <MessagesLayoutAuth>
      <div className="border border-gray-200 rounded-lg bg-background">
        <NotificationSettingsForm
          initialSettings={defaultSettings}
          onSave={handleSave}
        />
      </div>
    </MessagesLayoutAuth>
  );
}
