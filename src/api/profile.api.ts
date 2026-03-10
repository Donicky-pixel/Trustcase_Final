import apiClient from "@/lib/api-client";

export const profileApi = {
    // 獲取使用者基本資料
    getProfile: (userId: string) => apiClient(`/users/${userId}`),

    // 獲取使用者技能
    getUserSkills: (userId: string) => apiClient(`/user_skills/${userId}`),

    // 獲取使用者作品集
    getUserPortfolio: (userId: string) => apiClient(`/user_portfolio_items/${userId}`),

    // 獲取系統定義的技能清單
    getSkills: (category?: string) =>
        apiClient(category ? `/skills?category=${category}` : `/skills`),

    // 更新使用者基本資料
    updateProfile: (userId: string, data: any) =>
        apiClient(`/users/${userId}`, { method: "PATCH", data }),

    // 更新使用者的職業角色
    updateUserRole: (userId: string, skillId: string) =>
        apiClient(`/users/${userId}/role`, { method: "POST", data: { skill_id: skillId } }),

    // 新增技能
    addSkill: (data: { user_id: string; skill_name: string; category: string }) =>
        apiClient(`/user_skills`, { method: "POST", data }),

    // 刪除技能
    removeSkill: (skillId: string) =>
        apiClient(`/user_skills/${skillId}`, { method: "DELETE" }),

    // 新增作品集項目
    addPortfolioItem: (data: any) =>
        apiClient(`/user_portfolio_items`, { method: "POST", data }),

    // 更新作品集項目
    updatePortfolioItem: (id: string, data: any) =>
        apiClient(`/user_portfolio_items/${id}`, { method: "PATCH", data }),

    // 刪除作品集項目
    deletePortfolioItem: (id: string) =>
        apiClient(`/user_portfolio_items/${id}`, { method: "DELETE" }),
};
