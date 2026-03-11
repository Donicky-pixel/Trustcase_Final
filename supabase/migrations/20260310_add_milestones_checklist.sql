-- Add checklist JSONB column to milestones table
ALTER TABLE milestones ADD COLUMN IF NOT EXISTS checklist JSONB DEFAULT '[]';
