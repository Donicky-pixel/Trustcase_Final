IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'quote_status_enum') THEN
CREATE TYPE quote_status_enum AS ENUM ('draft', 'submitted', 'viewed', 'shortlisted', 'accepted', 'rejected', 'withdrawn');
  END IF;
CREATE TABLE IF NOT EXISTS quotes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,

  freelancer_id UUID REFERENCES users(id) ON DELETE CASCADE,
  team_id UUID REFERENCES teams(id) ON DELETE CASCADE,

  poc_amount NUMERIC(12,2) CHECK (poc_amount >= 0),
  poc_duration_days INTEGER CHECK (poc_duration_days > 0),
  poc_deliverables JSONB NOT NULL DEFAULT '[]'::jsonb,
  poc_revisions INTEGER DEFAULT 2 CHECK (poc_revisions >= 0),

  full_project_amount NUMERIC(12,2) CHECK (full_project_amount >= 0),
  full_project_amount_max NUMERIC(12,2),
  full_project_duration_days INTEGER CHECK (full_project_duration_days > 0),
  proposed_milestones JSONB NOT NULL DEFAULT '[]'::jsonb,

  cover_letter TEXT,
  highlights JSONB NOT NULL DEFAULT '[]'::jsonb,
  attachments JSONB NOT NULL DEFAULT '[]'::jsonb,

  status quote_status_enum NOT NULL DEFAULT 'draft',

  client_feedback TEXT,
  rejection_reason TEXT,

  submitted_at TIMESTAMPTZ,
  viewed_at TIMESTAMPTZ,
  responded_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ,

  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),

  CONSTRAINT chk_quote_provider_exclusive CHECK (NOT (freelancer_id IS NOT NULL AND team_id IS NOT NULL)),
  CONSTRAINT chk_quote_provider_required CHECK (freelancer_id IS NOT NULL OR team_id IS NOT NULL),
  CONSTRAINT chk_quote_amount_max CHECK (full_project_amount_max IS NULL OR full_project_amount_max >= full_project_amount)
);

CREATE INDEX IF NOT EXISTS idx_quotes_project ON quotes(project_id);
CREATE INDEX IF NOT EXISTS idx_quotes_freelancer ON quotes(freelancer_id);
CREATE INDEX IF NOT EXISTS idx_quotes_team ON quotes(team_id);
CREATE INDEX IF NOT EXISTS idx_quotes_status ON quotes(status);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'fk_projects_accepted_quote'
      AND conrelid = 'projects'::regclass
  ) THEN
    ALTER TABLE projects
      ADD CONSTRAINT fk_projects_accepted_quote
      FOREIGN KEY (accepted_quote_id)
      REFERENCES quotes(id)
      ON DELETE SET NULL;
  END IF;
END $$;