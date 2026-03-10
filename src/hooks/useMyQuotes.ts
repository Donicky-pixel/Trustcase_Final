import { useState, useEffect } from 'react';
import { useAuth as useClerkAuth } from '@clerk/clerk-react';
import { getAllMyQuotesAPI } from '@/api/quotes.api';
import type { Bid } from '@/types/projects';

export const useMyQuotes = (options?: { skip?: boolean }) => {
    const { getToken, isLoaded, isSignedIn } = useClerkAuth();
    const [quotes, setQuotes] = useState<Bid[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const skip = options?.skip ?? false;

    const fetchQuotes = async () => {
        if (skip) {
            setQuotes([]);
            setLoading(false);
            return;
        }
        if (!isLoaded || !isSignedIn) return;

        setLoading(true);
        try {
            const token = await getToken();
            const data = await getAllMyQuotesAPI(token);

            // 將後端欄位映射到前端 Bid 類型 (如果需要)
            // 後端 QuoteResponse 使用 full_project_amount, full_project_duration_days
            // 前端 Bid 使用 proposed_amount, proposed_duration_weeks
            const mappedQuotes = data.map((q: any) => ({
                id: q.id,
                project_id: q.project_id,
                freelancer_id: q.freelancer_id,
                proposed_amount: q.full_project_amount,
                proposed_duration_weeks: Math.round(q.full_project_duration_days / 7),
                proposal_summary: q.cover_letter,
                status: q.status,
                created_at: q.created_at,
                updated_at: q.updated_at,
                project: q.project
            }));

            setQuotes(mappedQuotes);
            setError(null);
        } catch (err: any) {
            // 403: 帳號非接案者身份，屬正常情況，靜默處理不報錯
            if (err.response?.status === 403) {
                setQuotes([]);
                return;
            }
            console.error('Failed to fetch my quotes:', err);
            setError(err.response?.data?.detail || '無法取得投標紀錄');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchQuotes();
    }, [isLoaded, isSignedIn, skip]);


    return { quotes, loading, error, refresh: fetchQuotes };
};
