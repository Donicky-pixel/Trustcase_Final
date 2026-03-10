import apiClient from "@/lib/api-client";

export const talentsApi = {
    // 獲取人才列表 (分頁)
    getTalents: (skip: number, limit: number) =>
        apiClient(`/talents?skip=${skip}&limit=${limit}`),

    // 獲取單一人才詳細資訊
    getTalentDetail: (talentId: string) =>
        apiClient(`/talents/${talentId}`),
};
