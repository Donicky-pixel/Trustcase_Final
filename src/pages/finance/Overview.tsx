import { useState } from "react";
import { FinanceLayout } from "@/components/finance/FinanceLayout";
import { StatCard } from "@/components/finance/StatCard";
import { EscrowStatusTable } from "@/components/finance/EscrowStatusTable";
import { PendingActionCard } from "@/components/finance/PendingActionCard";
import { RecentTransactions } from "@/components/finance/RecentTransactions";
import { IncomeTrendChart } from "@/components/finance/IncomeTrendChart";
import { DepositModal } from "@/components/finance/DepositModal";
import { ClaimModal } from "@/components/finance/ClaimModal";
import { WithdrawModal } from "@/components/finance/WithdrawModal";
import { Button } from "@/components/ui/button";
import { Wallet, Send, CheckCircle, TrendingUp } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import type { EscrowProjectStatus, TransactionWithDetails, IncomeTrend, PaymentMethod } from "@/types/finance";

// Mock data - 之後會換成真實 API
const mockClientStats = {
  escrowBalance: 150000,
  pendingRelease: 21250,
  pendingMilestones: 1,
  monthlySpent: 42500,
};

const mockFreelancerStats = {
  availableBalance: 42500,
  pendingReceive: 21250,
  pendingMilestones: 1,
  monthlyIncome: 63750,
  incomeTrend: "+25%",
};

const mockEscrowProjects: EscrowProjectStatus[] = [
  {
    projectId: "p1",
    projectTitle: "電商後台開發",
    totalAmount: 85000,
    releasedAmount: 25500,
    pendingAmount: 59500,
    milestones: [
      { id: "m3", title: "M3 前端開發", amount: 21250, status: "in_progress" },
      { id: "m4", title: "M4 後端開發", amount: 21250, status: "pending" },
      { id: "m5", title: "M5 測試", amount: 8500, status: "pending" },
      { id: "m6", title: "M6 部署上線", amount: 8500, status: "pending" },
    ],
  },
  {
    projectId: "p2",
    projectTitle: "Logo 設計專案",
    totalAmount: 15000,
    releasedAmount: 5250,
    pendingAmount: 9750,
    milestones: [
      { id: "m2b", title: "M2 概念提案", amount: 5250, status: "in_progress" },
      { id: "m3b", title: "M3 設計修改", amount: 3000, status: "pending" },
      { id: "m4b", title: "M4 最終交付", amount: 1500, status: "pending" },
    ],
  },
];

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
    description: "電商後台 M2「UI設計」",
    related_project_id: "p1",
    related_milestone_id: "m2",
    counterparty_id: null,
    counterparty_name: "王小明",
    payment_method_id: null,
    metadata: null,
    created_at: "2026-01-28T14:30:00Z",
    completed_at: "2026-01-28T14:35:00Z",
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
    description: "信用卡儲值",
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
    description: "電商後台 M1「需求確認」",
    related_project_id: "p1",
    related_milestone_id: "m1",
    counterparty_id: null,
    counterparty_name: "王小明",
    payment_method_id: null,
    metadata: null,
    created_at: "2026-01-22T16:00:00Z",
    completed_at: "2026-01-22T16:10:00Z",
  },
];

const mockIncomeTrend: IncomeTrend[] = [
  { month: "Aug", amount: 15000 },
  { month: "Sep", amount: 28000 },
  { month: "Oct", amount: 42000 },
  { month: "Nov", amount: 51000 },
  { month: "Dec", amount: 58000 },
  { month: "Jan", amount: 63750 },
];

const mockPaymentMethods: PaymentMethod[] = [
  {
    id: "pm1",
    user_id: "u1",
    type: "credit_card",
    is_default: true,
    nickname: null,
    card_last_four: "1234",
    card_brand: "Visa",
    card_expiry_month: 12,
    card_expiry_year: 27,
    bank_name: null,
    bank_code: null,
    account_name: null,
    account_last_four: null,
    is_verified: true,
    created_at: "2026-01-01T00:00:00Z",
    updated_at: "2026-01-01T00:00:00Z",
  },
];

export default function FinanceOverview() {
  const { profile } = useAuth(true);
  const [depositOpen, setDepositOpen] = useState(false);
  const [claimOpen, setClaimOpen] = useState(false);
  const [withdrawOpen, setWithdrawOpen] = useState(false);

  // 判斷用戶角色
  const isClient = profile?.role === "client";

  const handleDeposit = async (amount: number, paymentMethodId: string) => {
    console.log("Deposit:", amount, paymentMethodId);
    // TODO: Call API
  };

  const handleClaim = async (milestoneIds: string[]) => {
    console.log("Claim:", milestoneIds);
    // TODO: Call API
  };

  const handleWithdraw = async (amount: number) => {
    console.log("Withdraw:", amount);
    // TODO: Call API
  };

  const handlePendingAction = (action: { type: "release" | "claim"; id: string }) => {
    if (action.type === "claim") {
      setClaimOpen(true);
    }
    // TODO: Handle release for client
  };

  return (
    <FinanceLayout title="金流總覽">
      <div className="space-y-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {isClient ? (
            <>
              <StatCard
                icon={<Wallet className="w-5 h-5" />}
                label="託管帳戶"
                value={`NT$ ${mockClientStats.escrowBalance.toLocaleString()}`}
                action={
                  <Button size="sm" onClick={() => setDepositOpen(true)}>
                    儲值
                  </Button>
                }
                variant="primary"
              />
              <StatCard
                icon={<Send className="w-5 h-5" />}
                label="待放款"
                value={`NT$ ${mockClientStats.pendingRelease.toLocaleString()}`}
                subLabel={`${mockClientStats.pendingMilestones} 個里程碑`}
                variant="warning"
              />
              <StatCard
                icon={<CheckCircle className="w-5 h-5" />}
                label="已支付"
                value={`NT$ ${mockClientStats.monthlySpent.toLocaleString()}`}
                subLabel="本月累計"
                variant="success"
              />
            </>
          ) : (
            <>
              <StatCard
                icon={<Wallet className="w-5 h-5" />}
                label="可提領餘額"
                value={`NT$ ${mockFreelancerStats.availableBalance.toLocaleString()}`}
                action={
                  <Button size="sm" onClick={() => setWithdrawOpen(true)}>
                    提領
                  </Button>
                }
                variant="primary"
              />
              <StatCard
                icon={<Send className="w-5 h-5" />}
                label="待請款"
                value={`NT$ ${mockFreelancerStats.pendingReceive.toLocaleString()}`}
                subLabel={`${mockFreelancerStats.pendingMilestones} 個里程碑`}
                variant="warning"
              />
              <StatCard
                icon={<TrendingUp className="w-5 h-5" />}
                label="本月收入"
                value={`NT$ ${mockFreelancerStats.monthlyIncome.toLocaleString()}`}
                trend={{ value: mockFreelancerStats.incomeTrend, positive: true }}
                variant="success"
              />
            </>
          )}
        </div>

        {/* Escrow Status Table */}
        <EscrowStatusTable
          projects={mockEscrowProjects}
          role={isClient ? "client" : "freelancer"}
        />

        {/* Pending Actions */}
        <PendingActionCard
          actions={[
            {
              id: "a1",
              type: isClient ? "release" : "claim",
              projectTitle: "電商後台",
              milestoneTitle: "M2",
              amount: 21250,
            },
          ]}
          onAction={handlePendingAction}
        />

        {/* Freelancer Income Trend Chart */}
        {!isClient && <IncomeTrendChart data={mockIncomeTrend} />}

        {/* Recent Transactions */}
        <RecentTransactions transactions={mockTransactions} />
      </div>

      {/* Modals */}
      <DepositModal
        open={depositOpen}
        onOpenChange={setDepositOpen}
        paymentMethods={mockPaymentMethods}
        onDeposit={handleDeposit}
      />
      <ClaimModal
        open={claimOpen}
        onOpenChange={setClaimOpen}
        claimableItems={[
          {
            id: "c1",
            projectTitle: "電商後台",
            milestoneTitle: "M2 - UI/UX 設計",
            amount: 17000,
            approvedAt: "2026-01-28",
          },
        ]}
        bankAccountDisplay="台北富邦銀行 **** 7890"
        onClaim={handleClaim}
      />
      <WithdrawModal
        open={withdrawOpen}
        onOpenChange={setWithdrawOpen}
        availableBalance={mockFreelancerStats.availableBalance}
        bankAccountDisplay="台北富邦銀行 **** 7890"
        onWithdraw={handleWithdraw}
      />
    </FinanceLayout>
  );
}
