-- =====================================================================
-- BhuVetra OS v40 — Idempotent Auth, Org Membership & RLS Hardening SQL
-- Run AFTER field testing with PIN/Snapshot is complete.
-- =====================================================================

CREATE TABLE IF NOT EXISTS org_members (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  org_id TEXT NOT NULL,
  role_code TEXT NOT NULL CHECK (role_code IN (
    'BUYER_NRI','LAND_OWNER','CHANNEL_PARTNER','ACADEMY_LEARNER',
    'TELECALLER_AI','SITE_OPS','LEGAL_REGISTRY','BUILDER_ADMIN','SUPER_ADMIN'
  )),
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE org_members ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Self read org_members" ON org_members;
CREATE POLICY "Self read org_members"
  ON org_members FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION current_org_id() RETURNS TEXT
LANGUAGE sql STABLE AS $$
  SELECT org_id FROM org_members WHERE user_id = auth.uid();
$$;

CREATE OR REPLACE FUNCTION current_role_code() RETURNS TEXT
LANGUAGE sql STABLE AS $$
  SELECT role_code FROM org_members WHERE user_id = auth.uid();
$$;

ALTER TABLE leads ADD COLUMN IF NOT EXISTS org_id TEXT;
ALTER TABLE disputes ADD COLUMN IF NOT EXISTS org_id TEXT;
ALTER TABLE commissions ADD COLUMN IF NOT EXISTS org_id TEXT;

ALTER TABLE leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE disputes ENABLE ROW LEVEL SECURITY;
ALTER TABLE commissions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow anon read write app_state_snapshot" ON app_state_snapshot;
DROP POLICY IF EXISTS "Auth snapshot access" ON app_state_snapshot;
ALTER TABLE app_state_snapshot ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Auth snapshot access"
  ON app_state_snapshot FOR ALL TO authenticated
  USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Org leads access" ON leads;
CREATE POLICY "Org leads access"
  ON leads FOR ALL TO authenticated
  USING (org_id = current_org_id() OR current_role_code() = 'SUPER_ADMIN')
  WITH CHECK (org_id = current_org_id() OR current_role_code() = 'SUPER_ADMIN');

DROP POLICY IF EXISTS "Org disputes access" ON disputes;
CREATE POLICY "Org disputes access"
  ON disputes FOR ALL TO authenticated
  USING (org_id = current_org_id() OR current_role_code() = 'SUPER_ADMIN')
  WITH CHECK (org_id = current_org_id() OR current_role_code() = 'SUPER_ADMIN');

DROP POLICY IF EXISTS "Org commissions access" ON commissions;
CREATE POLICY "Org commissions access"
  ON commissions FOR ALL TO authenticated
  USING (
    (org_id = current_org_id() AND current_role_code() IN ('BUILDER_ADMIN','SUPER_ADMIN'))
    OR current_role_code() = 'CHANNEL_PARTNER'
  )
  WITH CHECK (org_id = current_org_id() AND current_role_code() IN ('BUILDER_ADMIN','SUPER_ADMIN'));

-- Storage bucket hardening for venture-media
INSERT INTO storage.buckets (id, name, public)
VALUES ('venture-media', 'venture-media', true)
ON CONFLICT (id) DO NOTHING;

-- Map your Supabase Auth user after creating it in Authentication -> Users:
-- INSERT INTO org_members (user_id, org_id, role_code)
-- VALUES ('<YOUR_AUTH_USER_UUID>', 'ORG-01', 'SUPER_ADMIN')
-- ON CONFLICT (user_id) DO UPDATE
-- SET org_id = EXCLUDED.org_id, role_code = EXCLUDED.role_code;
