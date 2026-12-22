-- BhuVetra OS v65 — Academy Access Requests & Media Metadata Schema
CREATE TABLE IF NOT EXISTS public.academy_module_access (
  id BIGSERIAL PRIMARY KEY,
  org_id TEXT NOT NULL DEFAULT 'ORG-01',
  module_id TEXT NOT NULL,
  is_unlocked BOOLEAN NOT NULL DEFAULT FALSE,
  updated_by TEXT DEFAULT 'admin',
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE (org_id, module_id)
);

CREATE TABLE IF NOT EXISTS public.academy_access_requests (
  id TEXT PRIMARY KEY,
  org_id TEXT NOT NULL DEFAULT 'ORG-01',
  learner_name TEXT NOT NULL,
  learner_phone TEXT NOT NULL,
  module_id TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING','APPROVED','REJECTED')),
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.academy_media_files (
  id TEXT PRIMARY KEY,
  org_id TEXT NOT NULL DEFAULT 'ORG-01',
  module_id TEXT NOT NULL,
  title TEXT NOT NULL,
  media_type TEXT NOT NULL DEFAULT 'pdf',
  storage_url TEXT NOT NULL,
  uploaded_by TEXT DEFAULT 'admin',
  created_at TIMESTAMPTZ DEFAULT now()
);
