import apiClient from "@/lib/api-client";

export const settingsApi = {
    // 獲取服務設定
    getServiceSettings: () =>
        apiClient(`/settings/service`),

    // 更新服務設定
    updateServiceSettings: (data: any) =>
        apiClient(`/settings/service`, { method: "POST", data }),

    // 獲取通知設定
    getNotificationSettings: () =>
        apiClient(`/settings/notification`),

    // 更新通知設定
    updateNotificationSettings: (data: any) =>
        apiClient(`/settings/notification`, { method: "POST", data }),

    // 獲取隱私設定
    getPrivacySettings: () =>
        apiClient(`/settings/privacy`),

    // 更新隱私設定
    updatePrivacySettings: (data: any) =>
        apiClient(`/settings/privacy`, { method: "POST", data }),
};
