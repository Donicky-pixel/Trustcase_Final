import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { mbtiTypeInfo } from "@/types/community";
import type { MbtiType } from "@/types/community";
import { Share2, RefreshCw, Lightbulb, Briefcase, MessageSquare, User } from "lucide-react";

interface MbtiResultProps {
  mbtiType: MbtiType;
  onRetake: () => void;
}

export function MbtiResult({ mbtiType, onRetake }: MbtiResultProps) {
  const info = mbtiTypeInfo[mbtiType];

  const handleShare = () => {
    const text = `我的接案人格是 ${mbtiType}「${info.title}」！快來測試你的接案人格 👉`;
    if (navigator.share) {
      navigator.share({
        title: "我的接案人格",
        text,
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(`${text} ${window.location.href}`);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Result Header */}
      <div className="text-center space-y-4">
        <p className="text-muted-foreground">你的接案人格是...</p>
        
        <Card className="border-2 border-primary bg-primary/5">
          <CardContent className="py-8">
            <div className="flex items-center justify-center gap-3 mb-4">
              <User className="w-8 h-8 text-primary" />
            </div>
            <h1 className="text-4xl font-bold text-primary mb-2">{mbtiType}</h1>
            <p className="text-xl text-foreground">「{info.title}」</p>
            <p className="mt-4 text-muted-foreground max-w-md mx-auto">
              {info.description}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Traits Section */}
      <Card>
        <CardContent className="p-6 space-y-6">
          {/* Traits */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-foreground font-medium">
              <Lightbulb className="w-5 h-5 text-primary" />
              你的特質
            </div>
            <div className="flex flex-wrap gap-2">
              {info.traits.map((trait, index) => (
                <Badge key={index} variant="secondary">
                  {trait}
                </Badge>
              ))}
            </div>
          </div>

          <Separator />

          {/* Project Types */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-foreground font-medium">
              <Briefcase className="w-5 h-5 text-primary" />
              適合的專案類型
            </div>
            <ul className="space-y-2">
              {info.projectTypes.map((type, index) => (
                <li key={index} className="flex items-center gap-2 text-muted-foreground">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                  {type}
                </li>
              ))}
            </ul>
          </div>

          <Separator />

          {/* Communication Tips */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-foreground font-medium">
              <MessageSquare className="w-5 h-5 text-primary" />
              與案主溝通建議
            </div>
            <ul className="space-y-2">
              {info.communicationTips.map((tip, index) => (
                <li key={index} className="flex items-center gap-2 text-muted-foreground">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                  {tip}
                </li>
              ))}
            </ul>
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex gap-4">
        <Button onClick={handleShare} variant="outline" className="flex-1">
          <Share2 className="w-4 h-4 mr-2" />
          分享結果
        </Button>
        <Button onClick={onRetake} variant="outline" className="flex-1">
          <RefreshCw className="w-4 h-4 mr-2" />
          重新測試
        </Button>
      </div>

      {/* Tip */}
      <div className="flex items-start gap-2 p-4 rounded-lg bg-muted/50">
        <Lightbulb className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
        <p className="text-sm text-muted-foreground">
          提示：此結果將顯示在你的個人資料中（可在設定中隱藏）
        </p>
      </div>
    </div>
  );
}
