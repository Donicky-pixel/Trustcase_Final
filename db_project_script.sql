-- 1. 定義 Projects 資料表有使用到的 Enum (必要的)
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

-- 2. 建立簡化版的 Projects 資料表 (移除 NOT NULL, REFERENCES, CHECK 約束)
CREATE TABLE IF NOT EXISTS projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  -- 移除 NOT NULL 與 REFERENCES
  client_id UUID,
  freelancer_id UUID,
  team_id UUID,
  category_id BIGINT,

  title TEXT,
  description TEXT,
  project_type project_type_enum,
  status project_status_enum DEFAULT 'draft',

  budget_type budget_type_enum DEFAULT 'fixed',
  budget_amount NUMERIC(12,2),
  hourly_rate NUMERIC(12,2),
  currency TEXT DEFAULT 'TWD',

  accepted_quote_id UUID,
  estimated_hours INTEGER,

  total_amount NUMERIC(12,2) DEFAULT 0,
  escrowed_amount NUMERIC(12,2) DEFAULT 0,
  released_amount NUMERIC(12,2) DEFAULT 0,

  is_poc BOOLEAN DEFAULT FALSE,
  poc_parent_project_id UUID,
  poc_amount NUMERIC(12,2),

  template_id UUID,

  completion_score INTEGER DEFAULT 0,

  start_date DATE,
  estimated_end_date DATE,
  actual_end_date DATE,

  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  deleted_at TIMESTAMPTZ
);