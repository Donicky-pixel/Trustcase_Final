import { useState } from "react";
import { FinanceLayout } from "@/components/finance/FinanceLayout";
import { TransactionDetailModal } from "@/components/finance/TransactionDetailModal";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Download, Search } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import type { TransactionWithDetails, TransactionType, TransactionStatus } from "@/types/finance";
import { transactionTypeLabels, transactionStatusLabels } from "@/types/finance";

// Mock data
const mockTransactions: TransactionWithDetails[] = [
  {
    id: "t1",
    transaction_number: "TXN-2026-0128-001",
    user_id: "u1",
    type: "release",
    amount: 17000,
    fee: 0,
    net_amount: 17000,
    status: "completed",
    description: "電商後台 M2",
    related_project_id: "p1",
    related_milestone_id: "m2",
    counterparty_id: null,
    counterparty_name: "王小明",
    payment_method_id: null,
    metadata: null,
    created_at: "2026-01-28T14:30:00Z",
    completed_at: "2026-01-28T14:35:00Z",
    project: { id: "p1", title: "電商後台開發" },
    milestone: { id: "m2", title: "UI設計" },
  },
  {
    id: "t2",
    transaction_number: "TXN-2026-0125-001",
    user_id: "u1",
    type: "deposit",
    amount: 100000,
    fee: 0,
    net_amount: 100000,
    status: "completed",
    description: "信用卡",
    related_project_id: null,
    related_milestone_id: null,
    counterparty_id: null,
    counterparty_name: null,
    payment_method_id: "pm1",
    metadata: null,
    created_at: "2026-01-25T10:00:00Z",
    completed_at: "2026-01-25T10:05:00Z",
  },
  {
    id: "t3",
    transaction_number: "TXN-2026-0122-001",
    user_id: "u1",
    type: "release",
    amount: 8500,
    fee: 0,
    net_amount: 8500,
    status: "completed",
    description: "電商後台 M1",
    related_project_id: "p1",
    related_milestone_id: "m1",
    counterparty_id: null,
    counterparty_name: "王小明",
    payment_method_id: null,
    metadata: null,
    created_at: "2026-01-22T16:00:00Z",
    completed_at: "2026-01-22T16:10:00Z",
    project: { id: "p1", title: "電商後台開發" },
    milestone: { id: "m1", title: "需求確認" },
  },
  {
    id: "t4",
    transaction_number: "TXN-2026-0120-001",
    user_id: "u1",
    type: "escrow",
    amount: 85000,
    fee: 0,
    net_amount: 85000,
    status: "completed",
    description: "電商後台啟動",
    related_project_id: "p1",
    related_milestone_id: null,
    counterparty_id: null,
    counterparty_name: null,
    payment_method_id: null,
    metadata: null,
    created_at: "2026-01-20T09:00:00Z",
    completed_at: "2026-01-20T09:05:00Z",
    project: { id: "p1", title: "電商後台開發" },
  },
  {
    id: "t5",
    transaction_number: "TXN-2026-0115-001",
    user_id: "u1",
    type: "release",
    amount: 2250,
    fee: 0,
    net_amount: 2250,
    status: "completed",
    description: "Logo M1",
    related_project_id: "p2",
    related_milestone_id: "m1b",
    counterparty_id: null,
    counterparty_name: "李小華",
    payment_method_id: null,
    metadata: null,
    created_at: "2026-01-15T11:00:00Z",
    completed_at: "2026-01-15T11:05:00Z",
    project: { id: "p2", title: "Logo 設計專案" },
    milestone: { id: "m1b", title: "初版設計" },
  },
];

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

export default function FinanceTransactions() {
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedTx, setSelectedTx] = useState<TransactionWithDetails | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);

  const filteredTransactions = mockTransactions.filter((tx) => {
    if (typeFilter !== "all" && tx.type !== typeFilter) return false;
    if (statusFilter !== "all" && tx.status !== statusFilter) return false;
    return true;
  });

  // Calculate summary
  const totalIncome = filteredTransactions
    .filter((tx) => tx.type === "deposit" || tx.type === "receive" || tx.type === "refund")
    .reduce((sum, tx) => sum + tx.net_amount, 0);
  const totalExpense = filteredTransactions
    .filter((tx) => tx.type === "escrow" || tx.type === "release" || tx.type === "withdraw" || tx.type === "fee")
    .reduce((sum, tx) => sum + tx.net_amount, 0);

  const handleRowClick = (tx: TransactionWithDetails) => {
    setSelectedTx(tx);
    setDetailOpen(true);
  };

  return (
    <FinanceLayout title="交易紀錄">
      <div className="space-y-6">
        {/* Filters */}
        <Card>
          <CardContent className="py-4">
            <div className="flex flex-wrap gap-4 items-center">
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">日期：</span>
                <Input type="date" className="w-36" defaultValue="2026-01-01" />
                <span className="text-sm text-muted-foreground">至</span>
                <Input type="date" className="w-36" defaultValue="2026-01-31" />
              </div>
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="類型" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部類型</SelectItem>
                  <SelectItem value="deposit">儲值</SelectItem>
                  <SelectItem value="escrow">託管</SelectItem>
                  <SelectItem value="release">放款</SelectItem>
                  <SelectItem value="receive">收款</SelectItem>
                  <SelectItem value="withdraw">提領</SelectItem>
                </SelectContent>
              </Select>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="狀態" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部狀態</SelectItem>
                  <SelectItem value="pending">處理中</SelectItem>
                  <SelectItem value="completed">已完成</SelectItem>
                  <SelectItem value="failed">失敗</SelectItem>
                </SelectContent>
              </Select>
              <div className="flex-1" />
              <Button variant="outline">
                <Download className="w-4 h-4 mr-2" />
                匯出 CSV
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Transactions Table */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">交易列表</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-2 font-medium text-muted-foreground">日期</th>
                    <th className="text-left py-3 px-2 font-medium text-muted-foreground">類型</th>
                    <th className="text-left py-3 px-2 font-medium text-muted-foreground">說明</th>
                    <th className="text-right py-3 px-2 font-medium text-muted-foreground">金額</th>
                    <th className="text-center py-3 px-2 font-medium text-muted-foreground">狀態</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTransactions.map((tx) => (
                    <tr
                      key={tx.id}
                      className="border-b last:border-0 hover:bg-muted/50 cursor-pointer transition-colors"
                      onClick={() => handleRowClick(tx)}
                    >
                      <td className="py-3 px-2">
                        {format(new Date(tx.created_at), "MM-dd")}
                      </td>
                      <td className="py-3 px-2">{transactionTypeLabels[tx.type]}</td>
                      <td className="py-3 px-2 text-muted-foreground">
                        {tx.description}
                      </td>
                      <td className={cn("py-3 px-2 text-right font-medium", typeColors[tx.type])}>
                        {tx.type === "deposit" || tx.type === "receive" || tx.type === "refund"
                          ? "+"
                          : "-"}
                        ${tx.net_amount.toLocaleString()}
                      </td>
                      <td className="py-3 px-2 text-center">
                        <Badge variant="secondary" className={statusColors[tx.status]}>
                          {transactionStatusLabels[tx.status]}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {filteredTransactions.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                沒有符合條件的交易紀錄
              </div>
            )}
          </CardContent>
        </Card>

        {/* Summary */}
        <Card>
          <CardContent className="py-4">
            <div className="flex flex-wrap gap-6 text-sm">
              <div>
                <span className="text-muted-foreground">總收入/儲值：</span>
                <span className="font-medium text-green-600">
                  +NT$ {totalIncome.toLocaleString()}
                </span>
              </div>
              <div>
                <span className="text-muted-foreground">總支出/放款：</span>
                <span className="font-medium text-red-600">
                  -NT$ {totalExpense.toLocaleString()}
                </span>
              </div>
              <div>
                <span className="text-muted-foreground">淨額：</span>
                <span className={cn("font-medium", totalIncome - totalExpense >= 0 ? "text-green-600" : "text-red-600")}>
                  {totalIncome - totalExpense >= 0 ? "+" : ""}NT$ {(totalIncome - totalExpense).toLocaleString()}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detail Modal */}
      <TransactionDetailModal
        open={detailOpen}
        onOpenChange={setDetailOpen}
        transaction={selectedTx}
      />
    </FinanceLayout>
  );
}
