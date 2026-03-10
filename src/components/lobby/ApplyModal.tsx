import { useState } from "react";
import { Check, X, Plus, Trash2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  FreelancerRole,
  freelancerRoleLabels,
  RankTier,
  rankTierLabels,
  rankTierEmoji,
} from "@/types/lobby";

interface ApplyModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  targetRole: FreelancerRole;
  roleRequirements: {
    min_rank_tier: RankTier;
    min_on_time_rate: number;
  };
  userQualifications: {
    rank_tier: RankTier;
    on_time_rate: number;
  };
  onSubmit: (data: { introduction: string; portfolio_links: string[] }) => void;
  isSubmitting?: boolean;
}

// Rank tier order for comparison
const rankOrder: RankTier[] = [
  "iron",
  "bronze",
  "silver",
  "gold",
  "platinum",
  "diamond",
  "master",
  "grandmaster",
];

function meetsRankRequirement(userRank: RankTier, minRank: RankTier): boolean {
  return rankOrder.indexOf(userRank) >= rankOrder.indexOf(minRank);
}

export function ApplyModal({
  open,
  onOpenChange,
  targetRole,
  roleRequirements,
  userQualifications,
  onSubmit,
  isSubmitting = false,
}: ApplyModalProps) {
  const [introduction, setIntroduction] = useState("");
  const [portfolioLinks, setPortfolioLinks] = useState<string[]>([]);
  const [newLink, setNewLink] = useState("");

  const rankMet = meetsRankRequirement(
    userQualifications.rank_tier,
    roleRequirements.min_rank_tier
  );
  const onTimeMet =
    userQualifications.on_time_rate >= roleRequirements.min_on_time_rate;
  const allMet = rankMet && onTimeMet;

  const handleAddLink = () => {
    if (newLink.trim() && !portfolioLinks.includes(newLink.trim())) {
      setPortfolioLinks([...portfolioLinks, newLink.trim()]);
      setNewLink("");
    }
  };

  const handleRemoveLink = (index: number) => {
    setPortfolioLinks(portfolioLinks.filter((_, i) => i !== index));
  };

  const handleSubmit = () => {
    onSubmit({
      introduction: introduction.trim(),
      portfolio_links: portfolioLinks,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            申請加入 - {freelancerRoleLabels[targetRole]} 角色
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Qualification Check */}
          <div className="space-y-3">
            <Label className="text-base font-medium">你的資格：</Label>
            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2">
                {rankMet ? (
                  <Check className="w-4 h-4 text-green-600" />
                ) : (
                  <X className="w-4 h-4 text-red-600" />
                )}
                <span>
                  牌位：{rankTierEmoji[userQualifications.rank_tier]}{" "}
                  {rankTierLabels[userQualifications.rank_tier]}
                </span>
                <span className={rankMet ? "text-green-600" : "text-red-600"}>
                  ({rankMet ? "符合" : "不符合"}{" "}
                  {rankTierLabels[roleRequirements.min_rank_tier]}+ 要求)
                </span>
              </div>
              <div className="flex items-center gap-2">
                {onTimeMet ? (
                  <Check className="w-4 h-4 text-green-600" />
                ) : (
                  <X className="w-4 h-4 text-red-600" />
                )}
                <span>準時率：{userQualifications.on_time_rate}%</span>
                <span className={onTimeMet ? "text-green-600" : "text-red-600"}>
                  ({onTimeMet ? "符合" : "不符合"} ≥
                  {roleRequirements.min_on_time_rate}% 要求)
                </span>
              </div>
            </div>
          </div>

          {/* Introduction */}
          <div className="space-y-2">
            <Label htmlFor="introduction">自我介紹</Label>
            <Textarea
              id="introduction"
              placeholder="向房主說明為什麼你適合這個角色..."
              value={introduction}
              onChange={(e) => setIntroduction(e.target.value)}
              rows={4}
            />
          </div>

          {/* Portfolio Links */}
          <div className="space-y-2">
            <Label>相關經驗（選填）</Label>
            <div className="flex gap-2">
              <Input
                placeholder="新增作品/經驗連結"
                value={newLink}
                onChange={(e) => setNewLink(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleAddLink()}
              />
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={handleAddLink}
              >
                <Plus className="w-4 h-4" />
              </Button>
            </div>
            {portfolioLinks.length > 0 && (
              <ul className="space-y-1 mt-2">
                {portfolioLinks.map((link, index) => (
                  <li
                    key={index}
                    className="flex items-center gap-2 text-sm text-gray-600 bg-gray-50 px-3 py-2 rounded"
                  >
                    <span className="flex-1 truncate">{link}</span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6"
                      onClick={() => handleRemoveLink(index)}
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            取消
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={!introduction.trim() || isSubmitting}
          >
            {isSubmitting ? "送出中..." : "送出申請"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
