-- ============================================================
-- TrustCase - contracts + audit_logs 資料表
-- 執行位置: Supabase SQL Editor
-- 對應: TrustCase_Module_Specification.md §模組 2, 4
-- ============================================================

-- 1. Contract status enum
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'contract_status_enum') THEN
    CREATE TYPE contract_status_enum AS ENUM ('draft', 'pending', 'active', 'terminated', 'expired');
  END IF;
END $$;

-- 2. Contracts 資料表
CREATE TABLE IF NOT EXISTS contracts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  status contract_status_enum DEFAULT 'draft',

  terms JSONB DEFAULT '{}',
  content_hash TEXT,

  client_signed_at TIMESTAMPTZ,
  client_ip TEXT,
  freelancer_signed_at TIMESTAMPTZ,
  freelancer_ip TEXT,

  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_contracts_project ON contracts(project_id);
CREATE INDEX IF NOT EXISTS idx_contracts_status ON contracts(status);

-- 3. Audit Logs 資料表 (不可篡改)
CREATE TABLE IF NOT EXISTS audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID,
  user_id UUID,
  action TEXT NOT NULL,
  payload JSONB DEFAULT '{}',
  payload_hash TEXT NOT NULL,
  ip_address TEXT DEFAULT '0.0.0.0',
  user_agent TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_audit_project ON audit_logs(project_id);
CREATE INDEX IF NOT EXISTS idx_audit_user ON audit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_action ON audit_logs(action);
CREATE INDEX IF NOT EXISTS idx_audit_created ON audit_logs(created_at DESC);

-- 4. Auto-update triggers
CREATE TRIGGER set_contracts_updated_at
BEFORE UPDATE ON contracts
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();
