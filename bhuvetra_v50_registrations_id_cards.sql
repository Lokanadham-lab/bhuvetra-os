-- =====================================================================
-- BhuVetra OS v50 — Org-Scoped Staff Registrations & ID Cards Schema
-- =====================================================================
CREATE TABLE IF NOT EXISTS public.org_registrations (
  id TEXT PRIMARY KEY,
  org_id TEXT NOT NULL,
  position_code TEXT NOT NULL CHECK (position_code IN (
    'BUYER_NRI','LAND_OWNER','CHANNEL_PARTNER','ACADEMY_LEARNER',
    'TELECALLER_AI','SITE_OPS','LEGAL_REGISTRY','BUILDER_ADMIN','SUPER_ADMIN'
  )),
  position_label TEXT NOT NULL,
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT DEFAULT '',
  rera_or_license TEXT DEFAULT '',
  zone TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'VERIFIED',
  issued_at DATE DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_org_reg_org_pos ON public.org_registrations (org_id, position_code);

ALTER TABLE public.org_registrations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Org registrations access" ON public.org_registrations;
CREATE POLICY "Org registrations access" ON public.org_registrations
  FOR ALL TO authenticated
  USING (org_id = current_org_id() OR current_role_code() = 'SUPER_ADMIN')
  WITH CHECK (org_id = current_org_id() OR current_role_code() = 'SUPER_ADMIN');
