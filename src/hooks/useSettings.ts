import { useState, useCallback } from "react";
import { toast } from "sonner";
import { settingsApi } from "@/api/settings.api";
import { supabase } from "@/integrations/supabase/client";
import type {
    ProfileVisibility,
    ContactVisibility
} from "@/types/profile";

export function useSettings(userId: string | undefined) {
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);

    // Notification settings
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

    // Privacy & Visibility settings
    const [profileVisibility, setProfileVisibility] = useState<ProfileVisibility>("public");
    const [contactVisibility, setContactVisibility] = useState<ContactVisibility>("clients_only");
    const [allowSearchIndexing, setAllowSearchIndexing] = useState(false);
    const [showInLeaderboard, setShowInLeaderboard] = useState(true);
    const [showInTalentPool, setShowInTalentPool] = useState(true);

    const fetchSettings = useCallback(async () => {
        if (!userId) return;
        setIsLoading(true);

        try {
            // 1. Fetch Notification Settings
<<<<<<< HEAD
            const notifData = await settingsApi.getNotificationSettings().catch(() => null);
=======
            const notifData = await settingsApi.getNotificationSettings(userId).catch(() => null);
>>>>>>> origin/trustcase_dev_v2
            if (notifData && Object.keys(notifData).length > 0) {
                setEmailNewMessage(notifData.email_new_message ?? true);
                setEmailNewBid(notifData.email_new_bid ?? true);
                setEmailPayment(notifData.email_payment ?? true);
                setEmailDailyDigest(notifData.email_daily_digest ?? false);
                setDesktopNotifications(notifData.desktop_notifications ?? true);
                setSoundEnabled(notifData.sound_enabled ?? true);
            }

            // 2. Fetch Privacy Settings
<<<<<<< HEAD
            const privacyData = await settingsApi.getPrivacySettings().catch(() => null);
=======
            const privacyData = await settingsApi.getPrivacySettings(userId).catch(() => null);
>>>>>>> origin/trustcase_dev_v2
            if (privacyData && Object.keys(privacyData).length > 0) {
                setProfileVisibility((privacyData.profile_visibility as ProfileVisibility) || "public");
                setContactVisibility((privacyData.contact_visibility as ContactVisibility) || "clients_only");
                setAllowSearchIndexing(privacyData.allow_search_indexing ?? false);
                setShowInLeaderboard(privacyData.show_in_leaderboard ?? true);
                setShowInTalentPool(privacyData.show_in_talent_pool ?? true);
            }

            // 3. Security Settings (暫由 UI 固定顯示，目前不需額外 API 呼叫)
        } catch (error) {
            console.error("抓取設定時發生錯誤:", error);
        } finally {
            setIsLoading(false);
        }
    }, [userId]);

    const handleSaveNotifications = async () => {
        if (!userId) return;
        setIsSaving(true);
        try {
<<<<<<< HEAD
            await settingsApi.updateNotificationSettings({
=======
            await settingsApi.updateNotificationSettings(userId, {
>>>>>>> origin/trustcase_dev_v2
                email_new_message: emailNewMessage,
                email_new_bid: emailNewBid,
                email_payment: emailPayment,
                email_daily_digest: emailDailyDigest,
                desktop_notifications: desktopNotifications,
                sound_enabled: soundEnabled,
            });
            toast.success("通知設定已成功更新");
        } catch (error) {
            console.error("儲存通知設定出錯:", error);
            toast.error("儲存失敗，請檢查 API 連線");
        } finally {
            setIsSaving(false);
        }
    };

    const handleSavePrivacy = async () => {
        if (!userId) return;
        setIsSaving(true);
        try {
<<<<<<< HEAD
            await settingsApi.updatePrivacySettings({
=======
            await settingsApi.updatePrivacySettings(userId, {
>>>>>>> origin/trustcase_dev_v2
                profile_visibility: profileVisibility,
                contact_visibility: contactVisibility,
                allow_search_indexing: allowSearchIndexing,
                show_in_leaderboard: showInLeaderboard,
                show_in_talent_pool: showInTalentPool,
            });
            toast.success("隱私設定已成功更新");
        } catch (error) {
            console.error("儲存隱私設定出錯:", error);
            toast.error("儲存失敗，請檢查連線");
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

    return {
        isLoading,
        isSaving,
        settings: {
            emailNewMessage, setEmailNewMessage,
            emailNewBid, setEmailNewBid,
            emailPayment, setEmailPayment,
            emailDailyDigest, setEmailDailyDigest,
            desktopNotifications, setDesktopNotifications,
            soundEnabled, setSoundEnabled,
            twoFactorEnabled, setTwoFactorEnabled,
            currentPassword, setCurrentPassword,
            newPassword, setNewPassword,
            confirmPassword, setConfirmPassword,
            profileVisibility, setProfileVisibility,
            contactVisibility, setContactVisibility,
            allowSearchIndexing, setAllowSearchIndexing,
            showInLeaderboard, setShowInLeaderboard,
            showInTalentPool, setShowInTalentPool
        },
        fetchSettings,
        handleSaveNotifications,
        handleSavePrivacy,
        handleChangePassword
    };
}
