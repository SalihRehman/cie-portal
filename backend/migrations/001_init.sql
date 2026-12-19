CREATE TABLE organizations (
  id SERIAL PRIMARY KEY,
  name VARCHAR(120) NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role VARCHAR(10) NOT NULL CHECK (role IN ('admin', 'editor', 'viewer')),
  org_id INT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE quality_metrics (
  id SERIAL PRIMARY KEY,
  org_id INT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  stage VARCHAR(40) NOT NULL,
  metric VARCHAR(60) NOT NULL,
  value NUMERIC(12,4) NOT NULL,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE gate_runs (
  id SERIAL PRIMARY KEY,
  org_id INT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  stage VARCHAR(40) NOT NULL,
  passed BOOLEAN NOT NULL,
  failures_json JSONB NOT NULL DEFAULT '[]',
  run_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE defects (
  id SERIAL PRIMARY KEY,
  org_id INT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  code VARCHAR(60) NOT NULL,
  category VARCHAR(20) NOT NULL CHECK (category IN ('AI_CONTENT', 'PUBLISHING', 'STATE', 'TENANT')),
  stage VARCHAR(40) NOT NULL,
  content_id VARCHAR(40) NOT NULL,
  severity VARCHAR(10) NOT NULL CHECK (severity IN ('low', 'medium', 'high', 'critical')),
  status VARCHAR(12) NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'resolved', 'closed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE state_transitions (
  id SERIAL PRIMARY KEY,
  org_id INT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  content_id VARCHAR(40) NOT NULL,
  from_state VARCHAR(20) NOT NULL,
  to_state VARCHAR(20) NOT NULL,
  valid BOOLEAN NOT NULL,
  at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE publish_jobs (
  id SERIAL PRIMARY KEY,
  org_id INT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  content_id VARCHAR(40) NOT NULL,
  platform VARCHAR(20) NOT NULL,
  status VARCHAR(12) NOT NULL CHECK (status IN ('queued', 'published', 'failed')),
  at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE test_runs (
  id SERIAL PRIMARY KEY,
  suite VARCHAR(80) NOT NULL,
  total INT NOT NULL,
  passed INT NOT NULL,
  failed INT NOT NULL,
  duration_ms INT NOT NULL,
  run_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE improvements (
  id SERIAL PRIMARY KEY,
  observation TEXT NOT NULL,
  recommendation TEXT NOT NULL,
  impact VARCHAR(10) NOT NULL CHECK (impact IN ('low', 'medium', 'high')),
  priority VARCHAR(2) NOT NULL CHECK (priority IN ('P1', 'P2', 'P3')),
  status VARCHAR(12) NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'planned', 'done'))
);

CREATE INDEX idx_users_org ON users(org_id);
CREATE INDEX idx_metrics_org_stage ON quality_metrics(org_id, stage, recorded_at DESC);
CREATE INDEX idx_gate_runs_org_stage ON gate_runs(org_id, stage, run_at DESC);
CREATE INDEX idx_defects_org ON defects(org_id, created_at DESC);
CREATE INDEX idx_defects_content ON defects(org_id, content_id);
CREATE INDEX idx_transitions_content ON state_transitions(org_id, content_id, at);
CREATE INDEX idx_publish_org ON publish_jobs(org_id, at DESC);