import type { Database } from "@/integrations/supabase/types";

// Enums from database
export type TransactionType = Database["public"]["Enums"]["transaction_type"];
export type TransactionStatus = Database["public"]["Enums"]["transaction_status"];
export type PaymentMethodType = Database["public"]["Enums"]["payment_method_type"];
export type ReportType = Database["public"]["Enums"]["report_type"];

// Table types
export type EscrowAccount = Database["public"]["Tables"]["escrow_accounts"]["Row"];
export type Transaction = Database["public"]["Tables"]["transactions"]["Row"];
export type PaymentMethod = Database["public"]["Tables"]["payment_methods"]["Row"];
export type InvoiceSetting = Database["public"]["Tables"]["invoice_settings"]["Row"];
export type WithdrawalSetting = Database["public"]["Tables"]["withdrawal_settings"]["Row"];
export type GeneratedReport = Database["public"]["Tables"]["generated_reports"]["Row"];

// Extended types with relations
export interface TransactionWithDetails extends Transaction {
  project?: {
    id: string;
    title: string;
  } | null;
  milestone?: {
    id: string;
    title: string;
  } | null;
}

// UI types for escrow status
export interface EscrowProjectStatus {
  projectId: string;
  projectTitle: string;
  totalAmount: number;
  releasedAmount: number;
  pendingAmount: number;
  milestones: {
    id: string;
    title: string;
    amount: number;
    status: "pending" | "funded" | "in_progress" | "submitted" | "revision_requested" | "accepted" | "released" | "disputed" | "cancelled";
  }[];
}

// Income trend data
export interface IncomeTrend {
  month: string;
  amount: number;
}

// Transaction filter params
export interface TransactionFilters {
  dateFrom?: string;
  dateTo?: string;
  type?: TransactionType | "all";
  projectId?: string | "all";
  status?: TransactionStatus | "all";
}

// Deposit form data
export interface DepositFormData {
  amount: number;
  paymentMethodId: string;
}

// Claim form data (freelancer)
export interface ClaimFormData {
  milestoneIds: string[];
}

// Withdraw form data
export interface WithdrawFormData {
  amount: number;
  paymentMethodId: string;
}

// Report generation form
export interface ReportFormData {
  reportType: ReportType;
  dateFrom: string;
  dateTo: string;
  fileFormat: "pdf" | "excel" | "csv";
}

// Transaction type labels
export const transactionTypeLabels: Record<TransactionType, string> = {
  deposit: "儲值",
  escrow: "託管",
  release: "放款",
  receive: "收款",
  withdraw: "提領",
  refund: "退款",
  fee: "手續費",
  adjustment: "調整",
};

// Transaction status labels
export const transactionStatusLabels: Record<TransactionStatus, string> = {
  pending: "處理中",
  completed: "已完成",
  failed: "失敗",
  cancelled: "已取消",
};

// Payment method type labels
export const paymentMethodTypeLabels: Record<PaymentMethodType, string> = {
  credit_card: "信用卡",
  bank_transfer: "銀行轉帳",
  atm: "ATM",
  convenience: "超商代碼",
};

// Report type labels
export const reportTypeLabels: Record<ReportType, string> = {
  income_expense: "收支明細報表",
  project_reconcile: "專案對帳報表",
  monthly_summary: "月結報表",
  annual_income: "年度收入證明",
  invoice_list: "發票彙整",
};
