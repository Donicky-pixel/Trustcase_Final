import { useState, useEffect } from "react";
import { useAuth as useClerkAuth } from "@clerk/clerk-react";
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
import { Skeleton } from "@/components/ui/skeleton";
import { Wallet, Send, CheckCircle, TrendingUp } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import api from "@/lib/axios";
import type { EscrowProjectStatus, TransactionWithDetails, IncomeTrend, PaymentMethod } from "@/types/finance";

// Income trend 暫時還沒有後端 API，保留 mock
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

interface FinanceStats {
  escrow_balance: number;
  pending_release: number;
  pending_milestones: number;
  monthly_spent: number;
  available_balance: number;
  pending_receive: number;
  monthly_income: number;
}

export default function FinanceOverview() {
  const { profile } = useAuth(true);
  const { getToken } = useClerkAuth();
  const { toast } = useToast();
  const [depositOpen, setDepositOpen] = useState(false);
  const [claimOpen, setClaimOpen] = useState(false);
  const [withdrawOpen, setWithdrawOpen] = useState(false);

  // Real data states
  const [stats, setStats] = useState<FinanceStats | null>(null);
  const [escrowProjects, setEscrowProjects] = useState<EscrowProjectStatus[]>([]);
  const [transactions, setTransactions] = useState<TransactionWithDetails[]>([]);
  const [loading, setLoading] = useState(true);

  // 判斷用戶角色
  const isClient = profile?.role === "client";

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const token = await getToken();
        const headers = token ? { Authorization: `Bearer ${token}` } : {};

        // Fetch summary + transactions in parallel
        const [summaryResp, txResp] = await Promise.all([
          api.get("/users/me/finance/summary", { headers }),
          api.get("/users/me/transactions?limit=10", { headers }),
        ]);

        setStats(summaryResp.data?.stats || null);
        setEscrowProjects(summaryResp.data?.escrow_projects || []);
        setTransactions(txResp.data || []);
      } catch (err) {
        console.error("Failed to fetch finance data:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleDeposit = async (amount: number, paymentMethodId: string) => {
    try {
      const token = await getToken();
      const resp = await api.post(
        `/milestones/${paymentMethodId}/fund`,
        {},
        { headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}) } }
      );
      if (resp.data?.checkout_url) {
        window.open(resp.data.checkout_url, "_blank");
      }
      toast({ title: "付款頁面已開啟", description: "請在新視窗完成付款" });
      setDepositOpen(false);
    } catch (err: any) {
      console.error("Deposit failed:", err);
      toast({ title: "儲值失敗", description: err?.response?.data?.detail || "請稍後再試", variant: "destructive" });
    }
  };

  const handleClaim = async (milestoneIds: string[]) => {
    try {
      const token = await getToken();
      for (const msId of milestoneIds) {
        await api.post(
          `/milestones/${msId}/approve`,
          {},
          { headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}) } }
        );
      }
      toast({ title: "請款成功", description: `已請款 ${milestoneIds.length} 個里程碑` });
      setClaimOpen(false);
    } catch (err: any) {
      console.error("Claim failed:", err);
      toast({ title: "請款失敗", description: err?.response?.data?.detail || "請稍後再試", variant: "destructive" });
    }
  };

  const handleWithdraw = async (amount: number) => {
    toast({ title: "提領功能開發中", description: "此功能尚未開放，敬請期待" });
    setWithdrawOpen(false);
  };

  const handlePendingAction = (action: { type: "release" | "claim"; id: string }) => {
    if (action.type === "claim") {
      setClaimOpen(true);
    } else if (action.type === "release") {
      setClaimOpen(true);
    }
  };

  // Build pending actions from escrow projects
  const pendingActions = escrowProjects.flatMap((p) =>
    p.milestones
      .filter((m) => m.status === "delivered")
      .map((m) => ({
        id: m.id,
        type: (isClient ? "release" : "claim") as "release" | "claim",
        projectTitle: p.projectTitle,
        milestoneTitle: m.title,
        amount: m.amount,
      }))
  );

  // Build claimable items from escrow projects (delivered/approved milestones)
  const claimableItems = escrowProjects.flatMap((p) =>
    p.milestones
      .filter((m) => m.status === "delivered" || m.status === "approved")
      .map((m) => ({
        id: m.id,
        projectTitle: p.projectTitle,
        milestoneTitle: m.title,
        amount: m.amount,
        approvedAt: new Date().toISOString().slice(0, 10),
      }))
  );

  const escrowBalance = stats?.escrow_balance ?? 0;
  const pendingRelease = stats?.pending_release ?? 0;
  const pendingMilestones = stats?.pending_milestones ?? 0;
  const monthlySpent = stats?.monthly_spent ?? 0;
  const availableBalance = stats?.available_balance ?? 0;
  const pendingReceive = stats?.pending_receive ?? 0;
  const monthlyIncome = stats?.monthly_income ?? 0;

  return (
    <FinanceLayout title="金流總覽">
      <div className="space-y-6">
        {/* Stats Cards */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="border rounded-lg p-6">
                <Skeleton className="h-4 w-20 mb-3" />
                <Skeleton className="h-8 w-32 mb-2" />
                <Skeleton className="h-3 w-24" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {isClient ? (
              <>
                <StatCard
                  icon={<Wallet className="w-5 h-5" />}
                  label="託管帳戶"
                  value={`NT$ ${escrowBalance.toLocaleString()}`}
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
                  value={`NT$ ${pendingRelease.toLocaleString()}`}
                  subLabel={`${pendingMilestones} 個里程碑`}
                  variant="warning"
                />
                <StatCard
                  icon={<CheckCircle className="w-5 h-5" />}
                  label="已支付"
                  value={`NT$ ${monthlySpent.toLocaleString()}`}
                  subLabel="本月累計"
                  variant="success"
                />
              </>
            ) : (
              <>
                <StatCard
                  icon={<Wallet className="w-5 h-5" />}
                  label="可提領餘額"
                  value={`NT$ ${availableBalance.toLocaleString()}`}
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
                  value={`NT$ ${pendingReceive.toLocaleString()}`}
                  subLabel={`${pendingMilestones} 個里程碑`}
                  variant="warning"
                />
                <StatCard
                  icon={<TrendingUp className="w-5 h-5" />}
                  label="本月收入"
                  value={`NT$ ${monthlyIncome.toLocaleString()}`}
                  variant="success"
                />
              </>
            )}
          </div>
        )}

        {/* Escrow Status Table */}
        <EscrowStatusTable
          projects={escrowProjects}
          role={isClient ? "client" : "freelancer"}
        />

        {/* Pending Actions */}
        {pendingActions.length > 0 && (
          <PendingActionCard
            actions={pendingActions}
            onAction={handlePendingAction}
          />
        )}

        {/* Freelancer Income Trend Chart */}
        {!isClient && <IncomeTrendChart data={mockIncomeTrend} />}

        {/* Recent Transactions */}
        <RecentTransactions transactions={transactions} />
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
        claimableItems={claimableItems}
        bankAccountDisplay="台北富邦銀行 **** 7890"
        onClaim={handleClaim}
      />
      <WithdrawModal
        open={withdrawOpen}
        onOpenChange={setWithdrawOpen}
        availableBalance={availableBalance}
        bankAccountDisplay="台北富邦銀行 **** 7890"
        onWithdraw={handleWithdraw}
      />
    </FinanceLayout>
  );
}
