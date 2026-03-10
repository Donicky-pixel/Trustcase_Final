import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import type { TransactionWithDetails, TransactionType, TransactionStatus } from "@/types/finance";
import { transactionTypeLabels, transactionStatusLabels } from "@/types/finance";

interface RecentTransactionsProps {
  transactions: TransactionWithDetails[];
}

const typeColors: Record<TransactionType, string> = {
  deposit: "text-green-600 dark:text-green-400",
  escrow: "text-red-600 dark:text-red-400",
  release: "text-red-600 dark:text-red-400",
  receive: "text-green-600 dark:text-green-400",
  withdraw: "text-red-600 dark:text-red-400",
  refund: "text-green-600 dark:text-green-400",
  fee: "text-red-600 dark:text-red-400",
  adjustment: "text-muted-foreground",
};

const statusColors: Record<TransactionStatus, string> = {
  pending: "bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300",
  completed: "bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300",
  failed: "bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300",
  cancelled: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
};

export function RecentTransactions({ transactions }: RecentTransactionsProps) {
  return (
    <Card>
      <CardHeader className="pb-3 flex flex-row items-center justify-between">
        <CardTitle className="text-base">最近交易</CardTitle>
        <Link
          to="/finance/transactions"
          className="text-sm text-primary hover:underline"
        >
          查看全部交易紀錄 →
        </Link>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {transactions.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">
              尚無交易紀錄
            </p>
          ) : (
            transactions.map((tx) => (
              <div
                key={tx.id}
                className="flex items-center justify-between py-2 border-b last:border-0"
              >
                <div className="flex items-center gap-4">
                  <span className="text-sm text-muted-foreground w-16">
                    {format(new Date(tx.created_at), "MM-dd")}
                  </span>
                  <span className="text-sm font-medium">
                    {transactionTypeLabels[tx.type]}
                  </span>
                  <span className="text-sm text-muted-foreground">
                    {tx.description || (tx.project?.title && `${tx.project.title} ${tx.milestone?.title || ""}`)}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <span
                    className={cn(
                      "text-sm font-medium",
                      typeColors[tx.type]
                    )}
                  >
                    {tx.type === "deposit" || tx.type === "receive" || tx.type === "refund"
                      ? "+"
                      : "-"}
                    NT$ {Math.abs(tx.net_amount).toLocaleString()}
                  </span>
                  <Badge variant="secondary" className={statusColors[tx.status]}>
                    {transactionStatusLabels[tx.status]}
                  </Badge>
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
}
