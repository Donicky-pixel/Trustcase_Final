-- ============================================================
-- TrustCase - files 資料表 (檔案上傳記錄)
-- 執行位置: Supabase SQL Editor
-- ============================================================

CREATE TABLE IF NOT EXISTS files (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  uploader_id UUID,
  file_name TEXT NOT NULL,
  file_size INTEGER NOT NULL DEFAULT 0,
  mime_type TEXT NOT NULL DEFAULT 'application/octet-stream',
  file_url TEXT,
  storage_path TEXT,
  content_hash TEXT,
  context TEXT DEFAULT 'general',
  related_id UUID,
  uploaded_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_files_uploader ON files(uploader_id);
CREATE INDEX IF NOT EXISTS idx_files_related ON files(related_id);
CREATE INDEX IF NOT EXISTS idx_files_context ON files(context);
