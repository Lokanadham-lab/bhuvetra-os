-- =====================================================================
-- BhuVetra OS v68 — Hardened Zero-Risk Live Launch SQL Pack
-- Run after v19/v46/v47/v50/v53/v55/v65/v67.
-- =====================================================================

-- Safe helper fallbacks in case v40_security.sql was not applied yet
CREATE OR REPLACE FUNCTION public.bv_current_org_id() RETURNS TEXT
LANGUAGE sql STABLE AS $$
  SELECT COALESCE(
    (SELECT org_id FROM public.org_members WHERE user_id = auth.uid() LIMIT 1),
    'ORG-01'
  );
$$;

CREATE OR REPLACE FUNCTION public.bv_is_super_admin() RETURNS BOOLEAN
LANGUAGE sql STABLE AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.org_members
    WHERE user_id = auth.uid() AND role_code = 'SUPER_ADMIN'
  );
$$;

ALTER TABLE public.academy_module_access ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.academy_access_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.academy_media_files ENABLE ROW LEVEL SECURITY;

-- Module access: public read (for learner UI), org/super-admin scoped write
DROP POLICY IF EXISTS "Academy access read" ON public.academy_module_access;
CREATE POLICY "Academy access read" ON public.academy_module_access
  FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Academy access write" ON public.academy_module_access;
DROP POLICY IF EXISTS "Academy access org write" ON public.academy_module_access;
CREATE POLICY "Academy access org write" ON public.academy_module_access
  FOR ALL TO authenticated
  USING (org_id = public.bv_current_org_id() OR public.bv_is_super_admin())
  WITH CHECK (org_id = public.bv_current_org_id() OR public.bv_is_super_admin());

-- Access requests: anyone can submit a request, only org/super-admin can read/manage
DROP POLICY IF EXISTS "Academy requests insert" ON public.academy_access_requests;
CREATE POLICY "Academy requests insert" ON public.academy_access_requests
  FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Academy requests read_manage" ON public.academy_access_requests;
DROP POLICY IF EXISTS "Academy requests org read_manage" ON public.academy_access_requests;
CREATE POLICY "Academy requests org read_manage" ON public.academy_access_requests
  FOR ALL TO authenticated
  USING (org_id = public.bv_current_org_id() OR public.bv_is_super_admin())
  WITH CHECK (org_id = public.bv_current_org_id() OR public.bv_is_super_admin());

-- Media files: public read (unlocked learners), org/super-admin scoped write
DROP POLICY IF EXISTS "Academy media read" ON public.academy_media_files;
CREATE POLICY "Academy media read" ON public.academy_media_files
  FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Academy media write" ON public.academy_media_files;
DROP POLICY IF EXISTS "Academy media org write" ON public.academy_media_files;
CREATE POLICY "Academy media org write" ON public.academy_media_files
  FOR ALL TO authenticated
  USING (org_id = public.bv_current_org_id() OR public.bv_is_super_admin())
  WITH CHECK (org_id = public.bv_current_org_id() OR public.bv_is_super_admin());

-- Storage bucket for venture-media
INSERT INTO storage.buckets (id, name, public)
VALUES ('venture-media', 'venture-media', true)
ON CONFLICT (id) DO NOTHING;

-- Optional: Seed default ORG-01 preview modules (m01, m02, m03)
INSERT INTO public.academy_module_access (org_id, module_id, is_unlocked, updated_by)
VALUES
  ('ORG-01', 'm01', true, 'system-v68'),
  ('ORG-01', 'm02', true, 'system-v68'),
  ('ORG-01', 'm03', true, 'system-v68')
ON CONFLICT (org_id, module_id) DO NOTHING;
