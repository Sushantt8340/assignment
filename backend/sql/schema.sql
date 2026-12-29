CREATE TABLE IF NOT EXISTS projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(150) NOT NULL CHECK (LENGTH(TRIM(name)) > 0),
  description TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS scans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  original_filename VARCHAR(255) NOT NULL CHECK (LENGTH(TRIM(original_filename)) > 0),
  zip_size_bytes INTEGER NOT NULL CHECK (zip_size_bytes > 0),
  status VARCHAR(20) NOT NULL DEFAULT 'Pending'
    CHECK (status IN ('Pending', 'Running', 'Completed', 'Failed')),
  error_message TEXT,
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS findings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  scan_id UUID NOT NULL REFERENCES scans(id) ON DELETE CASCADE,
  rule_id VARCHAR(255) NOT NULL,
  title VARCHAR(255) NOT NULL,
  severity VARCHAR(10) NOT NULL
    CHECK (severity IN ('Error', 'Warning', 'Info')),
  file_path VARCHAR(500) NOT NULL,
  line_number INTEGER NOT NULL CHECK (line_number >= 1),
  description TEXT NOT NULL,
  code_snippet TEXT NOT NULL DEFAULT '',
  status VARCHAR(20) NOT NULL DEFAULT 'Open'
    CHECK (status IN ('Open', 'Resolved', 'Ignored')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ai_insights (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  finding_id UUID NOT NULL UNIQUE REFERENCES findings(id) ON DELETE CASCADE,
  explanation TEXT,
  why_dangerous TEXT,
  exploit_scenario TEXT,
  impact TEXT,
  original_code TEXT,
  fixed_code TEXT,
  fix_rationale TEXT,
  model_used VARCHAR(150),
  explained_at TIMESTAMPTZ,
  fixed_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_scans_project_created
  ON scans (project_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_scans_created_desc
  ON scans (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_scans_status
  ON scans (status);

CREATE INDEX IF NOT EXISTS idx_findings_scan_severity
  ON findings (scan_id, severity);

CREATE INDEX IF NOT EXISTS idx_findings_scan_status
  ON findings (scan_id, status);

CREATE INDEX IF NOT EXISTS idx_findings_file_path
  ON findings (scan_id, file_path);
