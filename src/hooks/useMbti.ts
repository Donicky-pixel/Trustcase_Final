import { useState, useCallback, useEffect } from "react";
import { communityApi } from "@/api/community.api";
import { useToast } from "@/hooks/use-toast";
import type { MbtiQuestion, MbtiType } from "@/types/community";

type TestPhase = "intro" | "testing" | "result";

export function useMbti(userId: string | undefined) {
    const { toast } = useToast();

    const [phase, setPhase] = useState<TestPhase>("intro");
    const [questions, setQuestions] = useState<MbtiQuestion[]>([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [answers, setAnswers] = useState<Record<number, "A" | "B">>({});
    const [result, setResult] = useState<MbtiType | null>(null);
    const [existingResult, setExistingResult] = useState<MbtiType | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    // 初始化拉取題目與進度
    useEffect(() => {
        async function fetchData() {
            if (!userId) return;

            setIsLoading(true);
            try {
                const { data: questionsData } = await communityApi.getMbtiQuestions();
                setQuestions(questionsData || []);

                const { data: resultData } = await communityApi.getMbtiResult(userId);

                if (resultData) {
                    setExistingResult(resultData.mbti_type);
                    setResult(resultData.mbti_type);
                    setPhase("result");
                }

                const { data: progressData } = await communityApi.getMbtiProgress(userId);

                if (progressData && !resultData) {
                    setAnswers(progressData.answers);
                    setCurrentIndex(Math.max(0, progressData.current_question - 1));
                    setPhase("testing");
                }
            } catch (error) {
                console.error("Error fetching MBTI data:", error);
                toast({
                    title: "載入失敗",
                    description: "無法載入測試資料，請稍後再試",
                    variant: "destructive",
                });
            } finally {
                setIsLoading(false);
            }
        }

        fetchData();
    }, [userId, toast]);

    const handleStart = useCallback(async () => {
        if (!userId) return;
        try {
            await communityApi.saveMbtiProgress(userId, {}, 1);
            setPhase("testing");
            setAnswers({});
            setCurrentIndex(0);
        } catch (error) {
            console.error("Error starting test:", error);
        }
    }, [userId]);

    const handleAnswer = useCallback(async (answer: "A" | "B") => {
        if (!userId || !questions[currentIndex]) return;

        const questionNumber = questions[currentIndex].question_number;
        const newAnswers = { ...answers, [questionNumber]: answer };
        setAnswers(newAnswers);

        try {
            await communityApi.saveMbtiProgress(userId, newAnswers, currentIndex + 1);
        } catch (error) {
            console.error("Error saving progress:", error);
        }
    }, [userId, questions, currentIndex, answers]);

    const handlePrevious = useCallback(() => {
        if (currentIndex > 0) setCurrentIndex(prev => prev - 1);
    }, [currentIndex]);

    const handleNext = useCallback(() => {
        if (currentIndex < questions.length - 1) setCurrentIndex(prev => prev + 1);
    }, [currentIndex, questions.length]);

    const handleSubmit = useCallback(async () => {
        if (!userId) return;

        const scores = { E: 0, I: 0, S: 0, N: 0, T: 0, F: 0, J: 0, P: 0 };
        questions.forEach((q) => {
            const answer = answers[q.question_number];
            if (answer === "A") scores[q.a_preference as keyof typeof scores]++;
            else if (answer === "B") scores[q.b_preference as keyof typeof scores]++;
        });

        const mbtiType = (
            (scores.E >= scores.I ? "E" : "I") +
            (scores.S >= scores.N ? "S" : "N") +
            (scores.T >= scores.F ? "T" : "F") +
            (scores.J >= scores.P ? "J" : "P")
        ) as MbtiType;

        try {
            await communityApi.submitMbtiResult(userId, mbtiType, scores);
            setResult(mbtiType);
            setPhase("result");
        } catch (error) {
            console.error("Error submitting result:", error);
            toast({
                title: "提交失敗",
                description: "無法儲存測驗結果，請稍後再試",
                variant: "destructive",
            });
        }
    }, [userId, questions, answers, toast]);

    const handleRetake = useCallback(() => {
        setPhase("intro");
        setAnswers({});
        setCurrentIndex(0);
        setResult(null);
    }, []);

    return {
        phase,
        questions,
        currentIndex,
        answers,
        result,
        existingResult,
        isLoading,
        handleStart,
        handleAnswer,
        handlePrevious,
        handleNext,
        handleSubmit,
        handleRetake
    };
}
