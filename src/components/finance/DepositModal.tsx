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
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { CreditCard, Building2 } from "lucide-react";
import type { PaymentMethod } from "@/types/finance";

interface DepositModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  paymentMethods: PaymentMethod[];
  onDeposit: (amount: number, paymentMethodId: string) => Promise<void>;
}

const quickAmounts = [10000, 30000, 50000, 100000];

export function DepositModal({
  open,
  onOpenChange,
  paymentMethods,
  onDeposit,
}: DepositModalProps) {
  const [amount, setAmount] = useState(100000);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState(
    paymentMethods.find((p) => p.is_default)?.id || paymentMethods[0]?.id || ""
  );
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleDeposit = async () => {
    if (!agreeTerms || !selectedPaymentMethod) return;
    setIsLoading(true);
    try {
      await onDeposit(amount, selectedPaymentMethod);
      onOpenChange(false);
    } finally {
      setIsLoading(false);
    }
  };

  const fee = 0; // 0% fee for deposits
  const total = amount + fee;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>儲值至託管帳戶</DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Amount Input */}
          <div className="space-y-3">
            <Label>儲值金額</Label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                NT$
              </span>
              <Input
                type="number"
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
                className="pl-12"
                min={1000}
              />
            </div>
            <div className="flex gap-2">
              {quickAmounts.map((q) => (
                <Button
                  key={q}
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setAmount((prev) => prev + q)}
                >
                  +${(q / 1000).toFixed(0)}K
                </Button>
              ))}
            </div>
          </div>

          {/* Payment Method */}
          <div className="space-y-3">
            <Label>付款方式</Label>
            <RadioGroup
              value={selectedPaymentMethod}
              onValueChange={setSelectedPaymentMethod}
              className="space-y-2"
            >
              {paymentMethods.map((pm) => (
                <div
                  key={pm.id}
                  className="flex items-center space-x-3 border rounded-lg p-3 cursor-pointer hover:bg-muted/50"
                >
                  <RadioGroupItem value={pm.id} id={pm.id} />
                  <Label
                    htmlFor={pm.id}
                    className="flex items-center gap-2 cursor-pointer flex-1"
                  >
                    {pm.type === "credit_card" ? (
                      <CreditCard className="w-4 h-4" />
                    ) : (
                      <Building2 className="w-4 h-4" />
                    )}
                    <span>
                      {pm.type === "credit_card"
                        ? `**** ${pm.card_last_four}`
                        : pm.bank_name}
                    </span>
                    {pm.is_default && (
                      <span className="text-xs text-muted-foreground">
                        (預設)
                      </span>
                    )}
                  </Label>
                </div>
              ))}
            </RadioGroup>
          </div>

          <Separator />

          {/* Summary */}
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">儲值金額</span>
              <span>NT$ {amount.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">手續費 (0%)</span>
              <span>NT$ {fee.toLocaleString()}</span>
            </div>
            <Separator />
            <div className="flex justify-between font-medium">
              <span>實際扣款</span>
              <span>NT$ {total.toLocaleString()}</span>
            </div>
          </div>

          {/* Terms */}
          <div className="flex items-start gap-2">
            <Checkbox
              id="terms"
              checked={agreeTerms}
              onCheckedChange={(checked) => setAgreeTerms(checked === true)}
            />
            <Label htmlFor="terms" className="text-sm cursor-pointer">
              我同意 TrustCase 金流服務條款
            </Label>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            取消
          </Button>
          <Button
            onClick={handleDeposit}
            disabled={!agreeTerms || isLoading || amount < 1000}
          >
            {isLoading ? "處理中..." : "確認儲值"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
