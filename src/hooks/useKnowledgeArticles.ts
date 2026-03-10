import { useState, useEffect, useCallback } from "react";
import { communityApi } from "@/api/community.api";
import { useToast } from "@/hooks/use-toast";
import type { KnowledgeArticle } from "@/types/community";

export function useKnowledgeArticles(userId: string | undefined) {
    const { toast } = useToast();
    const [articles, setArticles] = useState<KnowledgeArticle[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        async function fetchArticles() {
            setIsLoading(true);
            try {
                const { data } = await communityApi.getKnowledgeArticles();
                setArticles(data || []);
            } catch (error) {
                console.error("Error fetching articles:", error);
            } finally {
                setIsLoading(false);
            }
        }

        fetchArticles();
    }, []);

    const getFeedback = useCallback(async (articleId: string) => {
        if (!userId) return null;
        try {
            const { data } = await communityApi.getArticleFeedback(articleId, userId);
            return data?.is_helpful ?? null;
        } catch (error) {
            console.error("Error checking feedback:", error);
            return null;
        }
    }, [userId]);

    const submitFeedback = useCallback(async (articleId: string, isHelpful: boolean) => {
        if (!userId) return;
        try {
            await communityApi.submitArticleFeedback(articleId, userId, isHelpful);
            toast({
                title: "感謝你的回饋！",
                description: isHelpful ? "很高興這篇文章對你有幫助" : "我們會努力改進內容",
            });
            return true;
        } catch (error) {
            console.error("Error submitting feedback:", error);
            return false;
        }
    }, [userId, toast]);

    return {
        articles,
        isLoading,
        getFeedback,
        submitFeedback
    };
}
