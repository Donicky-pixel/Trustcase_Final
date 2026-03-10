import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Download } from "lucide-react";
import { format } from "date-fns";
import type { TransactionWithDetails } from "@/types/finance";
import { transactionTypeLabels, transactionStatusLabels } from "@/types/finance";

interface TransactionDetailModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  transaction: TransactionWithDetails | null;
}

const statusColors = {
  pending: "bg-amber-100 text-amber-700",
  completed: "bg-green-100 text-green-700",
  failed: "bg-red-100 text-red-700",
  cancelled: "bg-gray-100 text-gray-700",
};

export function TransactionDetailModal({
  open,
  onOpenChange,
  transaction,
}: TransactionDetailModalProps) {
  if (!transaction) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>交易詳情</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">交易編號</span>
              <span className="font-mono">{transaction.transaction_number}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">交易時間</span>
              <span>
                {format(new Date(transaction.created_at), "yyyy-MM-dd HH:mm:ss")}
              </span>
            </div>
          </div>

          <Separator />

          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">類型</span>
              <span>{transactionTypeLabels[transaction.type]}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">金額</span>
              <span className="font-medium">
                NT$ {transaction.amount.toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">狀態</span>
              <Badge className={statusColors[transaction.status]}>
                {transactionStatusLabels[transaction.status]}
              </Badge>
            </div>
          </div>

          {(transaction.project || transaction.counterparty_name) && (
            <>
              <Separator />
              <div className="space-y-2 text-sm">
                {transaction.project && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">關聯專案</span>
                    <span>{transaction.project.title}</span>
                  </div>
                )}
                {transaction.milestone && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">關聯里程碑</span>
                    <span>{transaction.milestone.title}</span>
                  </div>
                )}
                {transaction.counterparty_name && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">
                      {transaction.type === "release" ? "收款方" : "付款方"}
                    </span>
                    <span>{transaction.counterparty_name}</span>
                  </div>
                )}
              </div>
            </>
          )}

          {transaction.fee > 0 && (
            <>
              <Separator />
              <div className="space-y-2 text-sm">
                <p className="font-medium">金額明細：</p>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">
                    {transaction.type === "release" ? "里程碑" : "交易"}金額
                  </span>
                  <span>NT$ {transaction.amount.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">
                    平台手續費 ({Math.round((transaction.fee / transaction.amount) * 100)}%)
                  </span>
                  <span className="text-red-600">
                    -NT$ {transaction.fee.toLocaleString()}
                  </span>
                </div>
                <Separator />
                <div className="flex justify-between font-medium">
                  <span>實際{transaction.type === "release" ? "入帳" : "扣款"}金額</span>
                  <span>NT$ {transaction.net_amount.toLocaleString()}</span>
                </div>
              </div>
            </>
          )}

          <Separator />

          <Button variant="outline" className="w-full">
            <Download className="w-4 h-4 mr-2" />
            下載收據
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
