import apiClient from "@/lib/api-client";
import type { MbtiQuestion, MbtiType, LearningResource, KnowledgeArticle } from "@/types/community";

export const communityApi = {
    // === MBTI Endpoints ===
    getMbtiQuestions: async () => {
        return await apiClient<{ data: MbtiQuestion[] }>("/community/mbti/questions");
    },

    getMbtiResult: async (userId: string) => {
        return await apiClient<{ data: { mbti_type: MbtiType } | null }>(`/community/mbti/results/${userId}`);
    },

    getMbtiProgress: async (userId: string) => {
        return await apiClient<{ data: { answers: Record<number, "A" | "B">; current_question: number } | null }>(`/community/mbti/progress/${userId}`);
    },

    saveMbtiProgress: async (userId: string, answers: Record<number, "A" | "B">, currentQuestion: number) => {
        return await apiClient("/community/mbti/progress", {
            method: "POST",
            data: {
                user_id: userId,
                answers: answers,
                current_question: currentQuestion
            }
        });
    },

    submitMbtiResult: async (userId: string, mbtiType: MbtiType, scores: Record<string, number>) => {
        return await apiClient("/community/mbti/submit", {
            method: "POST",
            data: {
                user_id: userId,
                mbti_type: mbtiType,
                scores: scores
            }
        });
    },

    // === Learning & Knowledge ===
    getLearningResources: async () => {
        return await apiClient<{ data: LearningResource[] }>("/community/learning");
    },

    getKnowledgeArticles: async () => {
        return await apiClient<{ data: KnowledgeArticle[] }>("/community/knowledge");
    },

    getArticleFeedback: async (articleId: string, userId: string) => {
        return await apiClient<{ data: { is_helpful: boolean } | null }>(`/community/knowledge/feedback/${articleId}?user_id=${userId}`);
    },

    submitArticleFeedback: async (articleId: string, userId: string, isHelpful: boolean) => {
        return await apiClient("/community/knowledge/feedback", {
            method: "POST",
            data: {
                article_id: articleId,
                user_id: userId,
                is_helpful: isHelpful
            }
        });
    }
};
