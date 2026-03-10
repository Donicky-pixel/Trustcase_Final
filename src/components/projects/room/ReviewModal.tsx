import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { cn } from "@/lib/utils";
import type { Milestone, AcceptanceCriteria } from "@/types/projects";

interface ReviewModalProps {
  milestone: Milestone;
  criteria: AcceptanceCriteria[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: ReviewFormData) => void;
}

interface ReviewFormData {
  decision: "approve" | "revision";
  checkedCriteria: string[];
  revisionNotes: string;
}

export function ReviewModal({
  milestone,
  criteria,
  open,
  onOpenChange,
  onSubmit,
}: ReviewModalProps) {
  const [formData, setFormData] = useState<ReviewFormData>({
    decision: "approve",
    checkedCriteria: [],
    revisionNotes: "",
  });

  const handleCriteriaChange = (criteriaId: string, checked: boolean) => {
    setFormData((prev) => ({
      ...prev,
      checkedCriteria: checked
        ? [...prev.checkedCriteria, criteriaId]
        : prev.checkedCriteria.filter((id) => id !== criteriaId),
    }));
  };

  const handleSubmit = () => {
    if (formData.decision === "revision" && !formData.revisionNotes.trim()) return;
    onSubmit(formData);
    onOpenChange(false);
  };

  const allCriteriaChecked = criteria.every((c) =>
    formData.checkedCriteria.includes(c.id)
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>
            驗收 M{milestone.order_index} 交付物
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-5 py-4">
          {/* Criteria Checklist */}
          {criteria.length > 0 && (
            <div>
              <Label className="mb-3 block">驗收標準檢查</Label>
              <div className="space-y-2">
                {criteria.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-start gap-2 p-2 rounded-lg hover:bg-gray-50"
                  >
                    <Checkbox
                      id={`criteria-${item.id}`}
                      checked={formData.checkedCriteria.includes(item.id)}
                      onCheckedChange={(checked) =>
                        handleCriteriaChange(item.id, checked === true)
                      }
                    />
                    <Label
                      htmlFor={`criteria-${item.id}`}
                      className="text-sm leading-tight cursor-pointer"
                    >
                      {item.description}
                    </Label>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Decision */}
          <div>
            <Label className="mb-3 block">驗收決定</Label>
            <RadioGroup
              value={formData.decision}
              onValueChange={(value) =>
                setFormData({ ...formData, decision: value as "approve" | "revision" })
              }
              className="space-y-2"
            >
              <div
                className={cn(
                  "flex items-center gap-3 p-3 rounded-lg border cursor-pointer",
                  formData.decision === "approve"
                    ? "border-green-500 bg-green-50"
                    : "border-gray-200 hover:border-gray-300"
                )}
              >
                <RadioGroupItem value="approve" id="approve" />
                <Label htmlFor="approve" className="flex-1 cursor-pointer">
                  <span className="font-medium text-green-700">驗收通過</span>
                  <span className="text-sm text-gray-500 ml-2">
                    同意放款 NT$ {milestone.amount.toLocaleString()}
                  </span>
                </Label>
              </div>
              <div
                className={cn(
                  "flex items-center gap-3 p-3 rounded-lg border cursor-pointer",
                  formData.decision === "revision"
                    ? "border-amber-500 bg-amber-50"
                    : "border-gray-200 hover:border-gray-300"
                )}
              >
                <RadioGroupItem value="revision" id="revision" />
                <Label htmlFor="revision" className="flex-1 cursor-pointer">
                  <span className="font-medium text-amber-700">要求修改</span>
                  <span className="text-sm text-gray-500 ml-2">
                    需補充/修正後重新提交
                  </span>
                </Label>
              </div>
            </RadioGroup>
          </div>

          {/* Revision Notes */}
          {formData.decision === "revision" && (
            <div>
              <Label className="mb-2 block">
                修改說明 <span className="text-red-500">*</span>
              </Label>
              <Textarea
                placeholder="請說明需要修改的內容..."
                rows={4}
                value={formData.revisionNotes}
                onChange={(e) =>
                  setFormData({ ...formData, revisionNotes: e.target.value })
                }
              />
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            取消
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={formData.decision === "revision" && !formData.revisionNotes.trim()}
            className={
              formData.decision === "approve"
                ? "bg-green-600 hover:bg-green-700"
                : "bg-amber-600 hover:bg-amber-700"
            }
          >
            確認送出
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
