import { useState, useEffect } from "react";
import { CommunityLayout } from "@/components/community/CommunityLayout";
import { MbtiIntro } from "@/components/community/mbti/MbtiIntro";
import { MbtiQuestion } from "@/components/community/mbti/MbtiQuestion";
import { MbtiResult } from "@/components/community/mbti/MbtiResult";
import { useAuth } from "@/hooks/useAuth";
// 1. 替換 import (刪除舊的 supabase，引入新的 useSupabase)
import { useSupabase } from "@/hooks/useSupabase";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import type { MbtiQuestion as MbtiQuestionType, MbtiType } from "@/types/community";

type TestPhase = "intro" | "testing" | "result";

export default function CommunityMbti() {
  // 2. 在元件的最上方呼叫 Hook
  const supabase = useSupabase();

  const { user, isLoading: authLoading } = useAuth(true);
  const { toast } = useToast();
  
  const [phase, setPhase] = useState<TestPhase>("intro");
  const [questions, setQuestions] = useState<MbtiQuestionType[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, "A" | "B">>({});
  const [result, setResult] = useState<MbtiType | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [existingResult, setExistingResult] = useState<MbtiType | null>(null);

  // Fetch questions and check for existing result
  useEffect(() => {
    async function fetchData() {
      if (!user) return;
      
      setIsLoading(true);
      try {
        // Fetch questions
        const { data: questionsData, error: questionsError } = await supabase
          .from("mbti_questions")
          .select("*")
          .order("question_number");
        
        if (questionsError) throw questionsError;
        setQuestions(questionsData || []);

        // Check for existing result
        const { data: resultData } = await supabase
          .from("mbti_results")
          .select("mbti_type")
          .eq("user_id", user.id)
          .order("completed_at", { ascending: false })
          .limit(1)
          .maybeSingle();
        
        if (resultData) {
          setExistingResult(resultData.mbti_type as MbtiType);
          setResult(resultData.mbti_type as MbtiType);
          setPhase("result");
        }

        // Check for in-progress test
        const { data: progressData } = await supabase
          .from("mbti_progress")
          .select("*")
          .eq("user_id", user.id)
          .maybeSingle();
        
        if (progressData && !resultData) {
          setAnswers(progressData.answers as Record<number, "A" | "B">);
          setCurrentIndex(progressData.current_question - 1);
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
  }, [user, toast, supabase]); // 將 supabase 加入 dependency array

  const handleStart = async () => {
    if (!user) return;
    
    try {
      // Create or update progress
      await supabase
        .from("mbti_progress")
        .upsert({
          user_id: user.id,
          answers: {},
          current_question: 1,
        });
      
      setPhase("testing");
      setAnswers({});
      setCurrentIndex(0);
    } catch (error) {
      console.error("Error starting test:", error);
    }
  };

  const handleAnswer = async (answer: "A" | "B") => {
    if (!user || !questions[currentIndex]) return;
    
    const questionNumber = questions[currentIndex].question_number;
    const newAnswers = { ...answers, [questionNumber]: answer };
    setAnswers(newAnswers);

    // Save progress
    try {
      await supabase
        .from("mbti_progress")
        .upsert({
          user_id: user.id,
          answers: newAnswers,
          current_question: currentIndex + 1,
        });
    } catch (error) {
      console.error("Error saving progress:", error);
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  const calculateResult = (): MbtiType => {
    const scores = { E: 0, I: 0, S: 0, N: 0, T: 0, F: 0, J: 0, P: 0 };
    
    questions.forEach((q) => {
      const answer = answers[q.question_number];
      if (answer === "A") {
        scores[q.a_preference as keyof typeof scores]++;
      } else if (answer === "B") {
        scores[q.b_preference as keyof typeof scores]++;
      }
    });

    const type = 
      (scores.E >= scores.I ? "E" : "I") +
      (scores.S >= scores.N ? "S" : "N") +
      (scores.T >= scores.F ? "T" : "F") +
      (scores.J >= scores.P ? "J" : "P");

    return type as MbtiType;
  };

  const handleSubmit = async () => {
    if (!user) return;
    
    const mbtiType = calculateResult();
    
    // Calculate detailed scores
    const scores = { E: 0, I: 0, S: 0, N: 0, T: 0, F: 0, J: 0, P: 0 };
    questions.forEach((q) => {
      const answer = answers[q.question_number];
      if (answer === "A") {
        scores[q.a_preference as keyof typeof scores]++;
      } else if (answer === "B") {
        scores[q.b_preference as keyof typeof scores]++;
      }
    });

    try {
      // Save result
      await supabase.from("mbti_results").insert({
        user_id: user.id,
        mbti_type: mbtiType,
        e_score: scores.E,
        i_score: scores.I,
        s_score: scores.S,
        n_score: scores.N,
        t_score: scores.T,
        f_score: scores.F,
        j_score: scores.J,
        p_score: scores.P,
      });

      // Delete progress
      await supabase
        .from("mbti_progress")
        .delete()
        .eq("user_id", user.id);

      setResult(mbtiType);
      setPhase("result");
      
      toast({
        title: "測試完成！",
        description: `你的接案人格是 ${mbtiType}`,
      });
    } catch (error) {
      console.error("Error submitting result:", error);
      toast({
        title: "儲存失敗",
        description: "無法儲存測試結果，請稍後再試",
        variant: "destructive",
      });
    }
  };

  const handleRetake = () => {
    setPhase("intro");
    setResult(null);
    setAnswers({});
    setCurrentIndex(0);
  };

  if (authLoading || isLoading) {
    return (
      <CommunityLayout title="MBTI 測試" description="發現你的接案人格">
        <div className="max-w-2xl mx-auto space-y-4">
          <Skeleton className="h-48 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
      </CommunityLayout>
    );
  }

  return (
    <CommunityLayout title="" description="">
      {phase === "intro" && <MbtiIntro onStart={handleStart} />}
      
      {phase === "testing" && questions[currentIndex] && (
        <MbtiQuestion
          question={questions[currentIndex]}
          currentIndex={currentIndex}
          totalQuestions={questions.length}
          selectedAnswer={answers[questions[currentIndex].question_number]}
          onAnswer={handleAnswer}
          onPrevious={handlePrevious}
          onNext={handleNext}
          canGoBack={currentIndex > 0}
          canGoNext={!!answers[questions[currentIndex].question_number]}
          isLastQuestion={currentIndex === questions.length - 1}
          onSubmit={handleSubmit}
        />
      )}
      
      {phase === "result" && result && (
        <MbtiResult mbtiType={result} onRetake={handleRetake} />
      )}
    </CommunityLayout>
  );
}