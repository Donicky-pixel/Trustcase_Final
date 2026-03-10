import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";

interface WithdrawModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  availableBalance: number;
  bankAccountDisplay: string;
  onWithdraw: (amount: number) => Promise<void>;
}

const WITHDRAW_FEE = 15; // NT$ 15 per withdrawal
const MIN_WITHDRAW = 1000;

export function WithdrawModal({
  open,
  onOpenChange,
  availableBalance,
  bankAccountDisplay,
  onWithdraw,
}: WithdrawModalProps) {
  const [amount, setAmount] = useState(availableBalance);
  const [isLoading, setIsLoading] = useState(false);

  const netAmount = Math.max(0, amount - WITHDRAW_FEE);
  const isValidAmount = amount >= MIN_WITHDRAW && amount <= availableBalance;

  const handleWithdraw = async () => {
    if (!isValidAmount) return;
    setIsLoading(true);
    try {
      await onWithdraw(amount);
      onOpenChange(false);
    } finally {
      setIsLoading(false);
    }
  };

  const handleWithdrawAll = () => {
    setAmount(availableBalance);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>提領餘額</DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <div className="text-sm">
            可提領餘額：
            <span className="font-medium text-foreground">
              NT$ {availableBalance.toLocaleString()}
            </span>
          </div>

          {/* Amount Input */}
          <div className="space-y-3">
            <Label>提領金額</Label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                  NT$
                </span>
                <Input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(Number(e.target.value))}
                  className="pl-12"
                  min={MIN_WITHDRAW}
                  max={availableBalance}
                />
              </div>
              <Button variant="outline" onClick={handleWithdrawAll}>
                全部提領
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              最低提領金額：NT$ {MIN_WITHDRAW.toLocaleString()}
            </p>
          </div>

          <Separator />

          {/* Summary */}
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">提領金額</span>
              <span>NT$ {amount.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">提領手續費</span>
              <span className="text-red-600">-NT$ {WITHDRAW_FEE.toLocaleString()}</span>
            </div>
            <Separator />
            <div className="flex justify-between font-medium">
              <span>實際入帳</span>
              <span className="text-green-600">NT$ {netAmount.toLocaleString()}</span>
            </div>
          </div>

          <div className="space-y-1 text-sm text-muted-foreground">
            <p>收款帳戶：{bankAccountDisplay}</p>
            <p>預計入帳：1-3 個工作天</p>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            取消
          </Button>
          <Button onClick={handleWithdraw} disabled={!isValidAmount || isLoading}>
            {isLoading ? "處理中..." : "確認提領"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
