CREATE TABLE IF NOT EXISTS users (
  id BIGSERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE,
  full_name VARCHAR(150),
  company VARCHAR(150),
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS tasks (
  id SERIAL PRIMARY KEY,
  task_code VARCHAR(20) UNIQUE NOT NULL,
  title TEXT NOT NULL,
  project_name TEXT NOT NULL,
  status VARCHAR(50) NOT NULL,
  quadrant VARCHAR(20) NOT NULL,
  due_date DATE NOT NULL,
  impact INTEGER NOT NULL CHECK (impact >= 1 AND impact <= 5),
  urgency INTEGER NOT NULL CHECK (urgency >= 1 AND urgency <= 5),
  is_directive BOOLEAN NOT NULL DEFAULT FALSE,
  can_delegate BOOLEAN NOT NULL DEFAULT FALSE,
  notes TEXT,
  company_name VARCHAR(150),
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_tasks_due_date ON tasks(due_date);
CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status);
CREATE INDEX IF NOT EXISTS idx_tasks_quadrant ON tasks(quadrant);
CREATE INDEX IF NOT EXISTS idx_tasks_company ON tasks(company_name);

CREATE TABLE IF NOT EXISTS oauth_users (
  id SERIAL PRIMARY KEY,
  provider VARCHAR(100) NOT NULL,
  provider_user_id VARCHAR(255) NOT NULL,
  display_name VARCHAR(255),
  email VARCHAR(255),
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  UNIQUE(provider, provider_user_id)
);

CREATE TABLE IF NOT EXISTS local_users (
  id SERIAL PRIMARY KEY,
  oauth_user_id INTEGER NOT NULL REFERENCES oauth_users(id) ON DELETE CASCADE,
  username VARCHAR(100) UNIQUE,
  full_name VARCHAR(150),
  email VARCHAR(255) UNIQUE,
  company VARCHAR(150),
  company_normalized VARCHAR(150),
  password_hash TEXT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_local_users_oauth_user_id ON local_users(oauth_user_id);
CREATE INDEX IF NOT EXISTS idx_local_users_email ON local_users(email);
CREATE INDEX IF NOT EXISTS idx_local_users_company_normalized ON local_users(company_normalized);

CREATE TABLE IF NOT EXISTS automation_runs (
  id SERIAL PRIMARY KEY,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  user_id INTEGER REFERENCES oauth_users(id) ON DELETE SET NULL,
  company_name VARCHAR(150),
  source_kind VARCHAR(20) NOT NULL,
  source_name TEXT,
  source_url TEXT,
  requested_process_type VARCHAR(20) NOT NULL,
  detected_process_type VARCHAR(20),
  detection_confidence VARCHAR(20),
  status VARCHAR(20) NOT NULL,
  duration_ms INTEGER,
  message TEXT,
  output_file_url TEXT
);

ALTER TABLE automation_runs
  ADD COLUMN IF NOT EXISTS started_at TIMESTAMP,
  ADD COLUMN IF NOT EXISTS finished_at TIMESTAMP;

CREATE INDEX IF NOT EXISTS idx_automation_runs_created_at ON automation_runs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_automation_runs_status ON automation_runs(status);
CREATE INDEX IF NOT EXISTS idx_automation_runs_company ON automation_runs(company_name);

CREATE TABLE IF NOT EXISTS runs (
  id SERIAL PRIMARY KEY,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
  user_id INTEGER REFERENCES oauth_users(id) ON DELETE SET NULL,
  company_name VARCHAR(150),
  source_kind VARCHAR(20) NOT NULL,
  source_name TEXT,
  source_url TEXT,
  requested_process_type VARCHAR(30) NOT NULL,
  current_status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
  duration_ms INTEGER,
  message TEXT
);

CREATE INDEX IF NOT EXISTS idx_runs_created_at ON runs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_runs_company ON runs(company_name);
CREATE INDEX IF NOT EXISTS idx_runs_current_status ON runs(current_status);

CREATE TABLE IF NOT EXISTS run_status (
  id SERIAL PRIMARY KEY,
  run_id INTEGER NOT NULL REFERENCES runs(id) ON DELETE CASCADE,
  status VARCHAR(20) NOT NULL,
  detail TEXT,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_run_status_run_id ON run_status(run_id);
CREATE INDEX IF NOT EXISTS idx_run_status_created_at ON run_status(created_at DESC);

CREATE TABLE IF NOT EXISTS run_artifacts (
  id SERIAL PRIMARY KEY,
  run_id INTEGER NOT NULL REFERENCES runs(id) ON DELETE CASCADE,
  artifact_type VARCHAR(50) NOT NULL,
  file_url TEXT,
  metadata JSONB,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_run_artifacts_run_id ON run_artifacts(run_id);

CREATE TABLE IF NOT EXISTS run_tasks (
  id BIGSERIAL PRIMARY KEY,
  run_id INTEGER NOT NULL REFERENCES runs(id) ON DELETE CASCADE,
  task_code VARCHAR(20),
  title TEXT,
  status VARCHAR(50),
  quadrant VARCHAR(20),
  due_date DATE,
  impact INTEGER,
  urgency INTEGER,
  priority VARCHAR(20),
  is_overdue BOOLEAN,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_run_tasks_run ON run_tasks(run_id);
