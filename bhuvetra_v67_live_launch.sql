-- =====================================================================
-- BhuVetra OS v67 — Complete Live & Launch SQL Pack
-- Run in Supabase SQL Editor after v19/v46/v47/v50/v53/v55.
-- =====================================================================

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

ALTER TABLE public.academy_module_access ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.academy_access_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.academy_media_files ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Academy access read" ON public.academy_module_access;
CREATE POLICY "Academy access read" ON public.academy_module_access
  FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Academy access write" ON public.academy_module_access;
CREATE POLICY "Academy access write" ON public.academy_module_access
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Academy requests insert" ON public.academy_access_requests;
CREATE POLICY "Academy requests insert" ON public.academy_access_requests
  FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Academy requests read_manage" ON public.academy_access_requests;
CREATE POLICY "Academy requests read_manage" ON public.academy_access_requests
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Academy media read" ON public.academy_media_files;
CREATE POLICY "Academy media read" ON public.academy_media_files
  FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Academy media write" ON public.academy_media_files;
CREATE POLICY "Academy media write" ON public.academy_media_files
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- Storage bucket for venture-media (PDFs, images, videos, academy files)
INSERT INTO storage.buckets (id, name, public)
VALUES ('venture-media', 'venture-media', true)
ON CONFLICT (id) DO NOTHING;
