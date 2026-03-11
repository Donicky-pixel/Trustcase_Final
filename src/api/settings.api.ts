import apiClient from "@/lib/api-client";

export const settingsApi = {
    // 獲取服務設定
<<<<<<< HEAD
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
=======
    getServiceSettings: (userId: string) =>
        apiClient(`/settings/service/${userId}`),

    // 更新服務設定
    updateServiceSettings: (userId: string, data: any) =>
        apiClient(`/settings/service/${userId}`, { method: "POST", data }),

    // 獲取通知設定
    getNotificationSettings: (userId: string) =>
        apiClient(`/settings/notification/${userId}`),

    // 更新通知設定
    updateNotificationSettings: (userId: string, data: any) =>
        apiClient(`/settings/notification/${userId}`, { method: "POST", data }),

    // 獲取隱私設定
    getPrivacySettings: (userId: string) =>
        apiClient(`/settings/privacy/${userId}`),

    // 更新隱私設定
    updatePrivacySettings: (userId: string, data: any) =>
        apiClient(`/settings/privacy/${userId}`, { method: "POST", data }),
>>>>>>> origin/trustcase_dev_v2
};
