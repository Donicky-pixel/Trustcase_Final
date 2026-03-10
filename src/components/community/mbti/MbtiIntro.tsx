import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Brain, Clock, HelpCircle, Check } from "lucide-react";

interface MbtiIntroProps {
  onStart: () => void;
}

export function MbtiIntro({ onStart }: MbtiIntroProps) {
  const benefits = [
    "了解自己的工作風格",
    "找到適合的專案類型",
    "提升與案主的溝通效率",
  ];

  return (
    <div className="max-w-2xl mx-auto">
      <Card className="border-2">
        <CardHeader className="text-center pb-4">
          <div className="mx-auto w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
            <Brain className="w-8 h-8 text-primary" />
          </div>
          <CardTitle className="text-2xl">發現你的接案人格</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="bg-muted/50 rounded-lg p-4 space-y-3">
            <p className="font-medium text-foreground">MBTI 測試可以幫助你：</p>
            <ul className="space-y-2">
              {benefits.map((benefit, index) => (
                <li key={index} className="flex items-center gap-2 text-muted-foreground">
                  <Check className="w-4 h-4 text-primary flex-shrink-0" />
                  {benefit}
                </li>
              ))}
            </ul>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-center gap-3 p-3 rounded-lg border bg-card">
              <Clock className="w-5 h-5 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium">測試時間</p>
                <p className="text-sm text-muted-foreground">約 5-10 分鐘</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-lg border bg-card">
              <HelpCircle className="w-5 h-5 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium">題目數量</p>
                <p className="text-sm text-muted-foreground">20 題</p>
              </div>
            </div>
          </div>

          <Button onClick={onStart} size="lg" className="w-full">
            開始測試
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
