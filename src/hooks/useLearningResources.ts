import { useState, useEffect } from "react";
import { communityApi } from "@/api/community.api";
import type { LearningResource } from "@/types/community";

export function useLearningResources() {
    const [resources, setResources] = useState<LearningResource[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        async function fetchResources() {
            setIsLoading(true);
            try {
                const { data } = await communityApi.getLearningResources();
                setResources(data || []);
            } catch (error) {
                console.error("Error fetching resources:", error);
            } finally {
                setIsLoading(false);
            }
        }

        fetchResources();
    }, []);

    return { resources, isLoading };
}
