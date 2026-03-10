import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import type { MbtiQuestion as MbtiQuestionType } from "@/types/community";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface MbtiQuestionProps {
  question: MbtiQuestionType;
  currentIndex: number;
  totalQuestions: number;
  selectedAnswer: "A" | "B" | undefined;
  onAnswer: (answer: "A" | "B") => void;
  onPrevious: () => void;
  onNext: () => void;
  canGoBack: boolean;
  canGoNext: boolean;
  isLastQuestion: boolean;
  onSubmit: () => void;
}

export function MbtiQuestion({
  question,
  currentIndex,
  totalQuestions,
  selectedAnswer,
  onAnswer,
  onPrevious,
  onNext,
  canGoBack,
  canGoNext,
  isLastQuestion,
  onSubmit,
}: MbtiQuestionProps) {
  const progress = ((currentIndex + 1) / totalQuestions) * 100;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Progress Header */}
      <div className="space-y-2">
        <div className="flex justify-between items-center text-sm text-muted-foreground">
          <span>MBTI 測試</span>
          <span>
            {currentIndex + 1} / {totalQuestions}
          </span>
        </div>
        <Progress value={progress} className="h-2" />
      </div>

      {/* Question Card */}
      <Card>
        <CardContent className="p-6 space-y-6">
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">
              問題 {currentIndex + 1}:
            </p>
            <h2 className="text-xl font-medium text-foreground">
              「{question.question_text}」
            </h2>
          </div>

          <div className="space-y-3">
            <button
              onClick={() => onAnswer("A")}
              className={cn(
                "w-full p-4 text-left rounded-lg border-2 transition-all",
                selectedAnswer === "A"
                  ? "border-primary bg-primary/5"
                  : "border-border hover:border-primary/50 hover:bg-muted/50"
              )}
            >
              <span className="font-medium text-primary mr-2">A.</span>
              <span className="text-foreground">{question.option_a}</span>
            </button>

            <button
              onClick={() => onAnswer("B")}
              className={cn(
                "w-full p-4 text-left rounded-lg border-2 transition-all",
                selectedAnswer === "B"
                  ? "border-primary bg-primary/5"
                  : "border-border hover:border-primary/50 hover:bg-muted/50"
              )}
            >
              <span className="font-medium text-primary mr-2">B.</span>
              <span className="text-foreground">{question.option_b}</span>
            </button>
          </div>
        </CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex justify-between">
        <Button
          variant="outline"
          onClick={onPrevious}
          disabled={!canGoBack}
        >
          <ChevronLeft className="w-4 h-4 mr-1" />
          上一題
        </Button>

        {isLastQuestion ? (
          <Button
            onClick={onSubmit}
            disabled={!selectedAnswer}
          >
            完成測試
          </Button>
        ) : (
          <Button
            onClick={onNext}
            disabled={!canGoNext}
          >
            下一題
            <ChevronRight className="w-4 h-4 ml-1" />
          </Button>
        )}
      </div>
    </div>
  );
}
