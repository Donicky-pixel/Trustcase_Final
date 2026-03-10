import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";

interface ClaimableItem {
  id: string;
  projectTitle: string;
  milestoneTitle: string;
  amount: number;
  approvedAt: string;
}

interface ClaimModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  claimableItems: ClaimableItem[];
  bankAccountDisplay: string;
  onClaim: (milestoneIds: string[]) => Promise<void>;
}

const PLATFORM_FEE_RATE = 0.1; // 10% platform fee

export function ClaimModal({
  open,
  onOpenChange,
  claimableItems,
  bankAccountDisplay,
  onClaim,
}: ClaimModalProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const toggleItem = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const selectedItems = claimableItems.filter((item) =>
    selectedIds.includes(item.id)
  );
  const totalAmount = selectedItems.reduce((sum, item) => sum + item.amount, 0);
  const platformFee = Math.floor(totalAmount * PLATFORM_FEE_RATE);
  const netAmount = totalAmount - platformFee;

  const handleClaim = async () => {
    if (selectedIds.length === 0) return;
    setIsLoading(true);
    try {
      await onClaim(selectedIds);
      onOpenChange(false);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>申請請款</DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Claimable Items */}
          <div className="space-y-3">
            <Label>可請款項目</Label>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {claimableItems.map((item) => (
                <div
                  key={item.id}
                  className="flex items-start gap-3 border rounded-lg p-3 cursor-pointer hover:bg-muted/50"
                  onClick={() => toggleItem(item.id)}
                >
                  <Checkbox
                    checked={selectedIds.includes(item.id)}
                    onCheckedChange={() => toggleItem(item.id)}
                  />
                  <div className="flex-1">
                    <p className="text-sm font-medium">
                      {item.projectTitle} - {item.milestoneTitle}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      驗收通過日：{item.approvedAt}
                    </p>
                  </div>
                  <span className="text-sm font-medium">
                    NT$ {item.amount.toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <Separator />

          {/* Summary */}
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">請款金額</span>
              <span>NT$ {totalAmount.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">平台佣金 (10%)</span>
              <span className="text-red-600">-NT$ {platformFee.toLocaleString()}</span>
            </div>
            <Separator />
            <div className="flex justify-between font-medium">
              <span>實際入帳</span>
              <span className="text-green-600">NT$ {netAmount.toLocaleString()}</span>
            </div>
          </div>

          <div className="text-sm text-muted-foreground">
            收款帳戶：{bankAccountDisplay}
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            取消
          </Button>
          <Button
            onClick={handleClaim}
            disabled={selectedIds.length === 0 || isLoading}
          >
            {isLoading ? "處理中..." : "確認請款"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
