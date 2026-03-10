-- =============================================
-- 金流管理模組資料庫建立
-- =============================================

-- 1. 建立交易類型 enum
CREATE TYPE transaction_type AS ENUM (
  'deposit',      -- 儲值
  'escrow',       -- 託管
  'release',      -- 放款
  'receive',      -- 收款
  'withdraw',     -- 提領
  'refund',       -- 退款
  'fee',          -- 手續費
  'adjustment'    -- 調整
);

-- 2. 建立交易狀態 enum
CREATE TYPE transaction_status AS ENUM (
  'pending',      -- 處理中
  'completed',    -- 已完成
  'failed',       -- 失敗
  'cancelled'     -- 已取消
);

-- 3. 建立付款方式類型 enum
CREATE TYPE payment_method_type AS ENUM (
  'credit_card',  -- 信用卡
  'bank_transfer',-- 銀行轉帳
  'atm',          -- ATM
  'convenience'   -- 超商代碼
);

-- 4. 建立報表類型 enum
CREATE TYPE report_type AS ENUM (
  'income_expense',     -- 收支明細報表
  'project_reconcile',  -- 專案對帳報表
  'monthly_summary',    -- 月結報表
  'annual_income',      -- 年度收入證明
  'invoice_list'        -- 發票彙整
);

-- 5. 建立託管帳戶表 (escrow_accounts)
CREATE TABLE public.escrow_accounts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  balance INTEGER NOT NULL DEFAULT 0,
  available_balance INTEGER NOT NULL DEFAULT 0,
  pending_release INTEGER NOT NULL DEFAULT 0,
  pending_receive INTEGER NOT NULL DEFAULT 0,
  total_deposited INTEGER NOT NULL DEFAULT 0,
  total_released INTEGER NOT NULL DEFAULT 0,
  total_received INTEGER NOT NULL DEFAULT 0,
  total_withdrawn INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id)
);

-- 6. 建立交易紀錄表 (transactions)
CREATE TABLE public.transactions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  transaction_number TEXT NOT NULL UNIQUE,
  user_id UUID NOT NULL,
  type transaction_type NOT NULL,
  amount INTEGER NOT NULL,
  fee INTEGER NOT NULL DEFAULT 0,
  net_amount INTEGER NOT NULL,
  status transaction_status NOT NULL DEFAULT 'pending',
  description TEXT,
  related_project_id UUID REFERENCES public.projects(id) ON DELETE SET NULL,
  related_milestone_id UUID REFERENCES public.milestones(id) ON DELETE SET NULL,
  counterparty_id UUID,
  counterparty_name TEXT,
  payment_method_id UUID,
  metadata JSONB,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  completed_at TIMESTAMP WITH TIME ZONE
);

-- 7. 建立付款方式表 (payment_methods)
CREATE TABLE public.payment_methods (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  type payment_method_type NOT NULL,
  is_default BOOLEAN NOT NULL DEFAULT false,
  nickname TEXT,
  -- 信用卡相關
  card_last_four TEXT,
  card_brand TEXT,
  card_expiry_month INTEGER,
  card_expiry_year INTEGER,
  -- 銀行帳戶相關
  bank_name TEXT,
  bank_code TEXT,
  account_name TEXT,
  account_last_four TEXT,
  -- 通用
  is_verified BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- 8. 建立發票設定表 (invoice_settings)
CREATE TABLE public.invoice_settings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE,
  invoice_type TEXT NOT NULL DEFAULT 'two_copy', -- two_copy: 二聯式, three_copy: 三聯式
  company_name TEXT,
  tax_id TEXT,
  invoice_address TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- 9. 建立提領設定表 (withdrawal_settings)
CREATE TABLE public.withdrawal_settings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE,
  auto_withdraw BOOLEAN NOT NULL DEFAULT false,
  withdraw_threshold INTEGER NOT NULL DEFAULT 5000,
  withdraw_frequency TEXT NOT NULL DEFAULT 'weekly', -- daily, weekly, biweekly, monthly
  identity_type TEXT NOT NULL DEFAULT 'individual', -- individual, company
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- 10. 建立報表歷史表 (generated_reports)
CREATE TABLE public.generated_reports (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  report_type report_type NOT NULL,
  report_name TEXT NOT NULL,
  date_from DATE NOT NULL,
  date_to DATE NOT NULL,
  file_format TEXT NOT NULL DEFAULT 'pdf', -- pdf, excel, csv
  file_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- 11. 啟用 RLS
ALTER TABLE public.escrow_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_methods ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invoice_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.withdrawal_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.generated_reports ENABLE ROW LEVEL SECURITY;

-- 12. escrow_accounts RLS policies
CREATE POLICY "Users can view their own escrow account"
  ON public.escrow_accounts FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own escrow account"
  ON public.escrow_accounts FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own escrow account"
  ON public.escrow_accounts FOR UPDATE
  USING (auth.uid() = user_id);

-- 13. transactions RLS policies
CREATE POLICY "Users can view their own transactions"
  ON public.transactions FOR SELECT
  USING (auth.uid() = user_id OR auth.uid() = counterparty_id);

CREATE POLICY "Users can insert their own transactions"
  ON public.transactions FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- 14. payment_methods RLS policies
CREATE POLICY "Users can view their own payment methods"
  ON public.payment_methods FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own payment methods"
  ON public.payment_methods FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own payment methods"
  ON public.payment_methods FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own payment methods"
  ON public.payment_methods FOR DELETE
  USING (auth.uid() = user_id);

-- 15. invoice_settings RLS policies
CREATE POLICY "Users can view their own invoice settings"
  ON public.invoice_settings FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can manage their own invoice settings"
  ON public.invoice_settings FOR ALL
  USING (auth.uid() = user_id);

-- 16. withdrawal_settings RLS policies
CREATE POLICY "Users can view their own withdrawal settings"
  ON public.withdrawal_settings FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can manage their own withdrawal settings"
  ON public.withdrawal_settings FOR ALL
  USING (auth.uid() = user_id);

-- 17. generated_reports RLS policies
CREATE POLICY "Users can view their own reports"
  ON public.generated_reports FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own reports"
  ON public.generated_reports FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own reports"
  ON public.generated_reports FOR DELETE
  USING (auth.uid() = user_id);

-- 18. 建立索引
CREATE INDEX idx_escrow_accounts_user ON public.escrow_accounts(user_id);
CREATE INDEX idx_transactions_user ON public.transactions(user_id);
CREATE INDEX idx_transactions_counterparty ON public.transactions(counterparty_id);
CREATE INDEX idx_transactions_project ON public.transactions(related_project_id);
CREATE INDEX idx_transactions_milestone ON public.transactions(related_milestone_id);
CREATE INDEX idx_transactions_type ON public.transactions(type);
CREATE INDEX idx_transactions_status ON public.transactions(status);
CREATE INDEX idx_transactions_created ON public.transactions(created_at DESC);
CREATE INDEX idx_payment_methods_user ON public.payment_methods(user_id);
CREATE INDEX idx_generated_reports_user ON public.generated_reports(user_id);

-- 19. 建立 updated_at triggers
CREATE TRIGGER update_escrow_accounts_updated_at
  BEFORE UPDATE ON public.escrow_accounts
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_payment_methods_updated_at
  BEFORE UPDATE ON public.payment_methods
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_invoice_settings_updated_at
  BEFORE UPDATE ON public.invoice_settings
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_withdrawal_settings_updated_at
  BEFORE UPDATE ON public.withdrawal_settings
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();