import { CommunityLayout } from "@/components/community/CommunityLayout";
import { MbtiIntro } from "@/components/community/mbti/MbtiIntro";
import { MbtiQuestion } from "@/components/community/mbti/MbtiQuestion";
import { MbtiResult } from "@/components/community/mbti/MbtiResult";
import { useAuth } from "@/hooks/useAuth";
import { useMbti } from "@/hooks/useMbti";
import { Skeleton } from "@/components/ui/skeleton";

export default function CommunityMbti() {
  const { profile, isLoading: authLoading } = useAuth(true);

  const {
    phase,
    questions,
    currentIndex,
    answers,
    result,
    isLoading,
    handleStart,
    handleAnswer,
    handlePrevious,
    handleNext,
    handleSubmit,
    handleRetake,
  } = useMbti(profile?.id);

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