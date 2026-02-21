DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'quote_status_enum') THEN
    CREATE TYPE quote_status_enum AS ENUM ('draft', 'submitted', 'viewed', 'shortlisted', 'accepted', 'rejected', 'withdrawn');
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS quotes (
  id UUID,
  project_id UUID,
  freelancer_id UUID,
  team_id UUID,

  poc_amount NUMERIC(12,2),
  poc_duration_days INTEGER,
  poc_deliverables JSONB,
  poc_revisions INTEGER,

  full_project_amount NUMERIC(12,2),
  full_project_amount_max NUMERIC(12,2),
  full_project_duration_days INTEGER,
  proposed_milestones JSONB,

  cover_letter TEXT,
  highlights JSONB,
  attachments JSONB,

  status quote_status_enum DEFAULT 'draft', 

  client_feedback TEXT,
  rejection_reason TEXT,

  submitted_at TIMESTAMPTZ,
  viewed_at TIMESTAMPTZ,
  responded_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ,

  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ
);