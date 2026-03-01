-- 定義 Projects 資料表有使用到的 Enum (必要的)
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'project_status_enum') THEN
    CREATE TYPE project_status_enum AS ENUM ('draft', 'published', 'negotiating', 'active', 'completed', 'cancelled', 'disputed');
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'project_type_enum') THEN
    CREATE TYPE project_type_enum AS ENUM ('web_development', 'app_development', 'ui_ux_design', 'sql_design', 'devops', 'ai_ml', 'other');
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'budget_type_enum') THEN
    CREATE TYPE budget_type_enum AS ENUM ('fixed', 'hourly');
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  client_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,

  freelancer_id UUID REFERENCES users(id) ON DELETE SET NULL,
  team_id UUID REFERENCES teams(id) ON DELETE SET NULL,

  category_id BIGINT REFERENCES project_categories(id) ON DELETE SET NULL,

  title TEXT NOT NULL,
  description TEXT,
  project_type project_type_enum,
  status project_status_enum NOT NULL DEFAULT 'draft',

  budget_type budget_type_enum DEFAULT 'fixed',
  budget_amount NUMERIC(12,2) CHECK (budget_amount >= 0),
  hourly_rate NUMERIC(12,2) CHECK (hourly_rate >= 0),
  currency TEXT DEFAULT 'TWD',

  accepted_quote_id UUID, -- FK 稍後補
  estimated_hours INTEGER CHECK (estimated_hours >= 0),

  total_amount NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (total_amount >= 0),
  escrowed_amount NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (escrowed_amount >= 0),
  released_amount NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (released_amount >= 0),

  is_poc BOOLEAN DEFAULT FALSE,
  poc_parent_project_id UUID REFERENCES projects(id) ON DELETE SET NULL,
  poc_amount NUMERIC(12,2) CHECK (poc_amount >= 0),

  template_id UUID, -- FK 稍後補

  completion_score INTEGER DEFAULT 0 CHECK (completion_score >= 0 AND completion_score <= 100),

  start_date DATE,
  estimated_end_date DATE,
  actual_end_date DATE,

  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMPTZ,

  CONSTRAINT chk_provider_exclusive CHECK (NOT (freelancer_id IS NOT NULL AND team_id IS NOT NULL)),
  CONSTRAINT chk_escrowed_lte_total CHECK (escrowed_amount <= total_amount),
  CONSTRAINT chk_released_lte_escrowed CHECK (released_amount <= escrowed_amount)
);

CREATE INDEX IF NOT EXISTS idx_projects_client ON projects(client_id);
CREATE INDEX IF NOT EXISTS idx_projects_freelancer ON projects(freelancer_id);
CREATE INDEX IF NOT EXISTS idx_projects_team ON projects(team_id);
CREATE INDEX IF NOT EXISTS idx_projects_category ON projects(category_id);
CREATE INDEX IF NOT EXISTS idx_projects_status ON projects(status) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_projects_is_poc ON projects(is_poc);