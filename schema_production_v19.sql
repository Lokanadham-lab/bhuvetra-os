-- =====================================================================
-- BhuVetra OS v19 — Production Supabase SQL Schema
-- Features: LGD Geo-Tree, Projects, Plots, Atomic Hold RPC,
--           PIN-Hashed Role Credentials, Cloud Snapshot, Audit Log
-- Powered by Lokanadh Digital Services
-- =====================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- 1. LGD Geo-Nodes (State/UT -> District -> Sub-District -> Village/City -> Locality)
CREATE TABLE IF NOT EXISTS geo_nodes (
  id BIGSERIAL PRIMARY KEY,
  parent_id BIGINT REFERENCES geo_nodes(id) ON DELETE SET NULL,
  node_type TEXT NOT NULL, -- state, ut, district, sub_district, gram_panchayat, revenue_village, city, ward, locality
  lgd_code TEXT,
  pincode TEXT,
  name_en TEXT NOT NULL,
  name_local JSONB DEFAULT '{}'::jsonb,
  search_aliases TEXT[] DEFAULT '{}',
  lat DOUBLE PRECISION,
  lng DOUBLE PRECISION,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_geo_nodes_type_lgd
  ON geo_nodes (node_type, lgd_code) WHERE lgd_code IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_geo_parent ON geo_nodes (parent_id);
CREATE INDEX IF NOT EXISTS idx_geo_name_trgm ON geo_nodes USING gin (name_en gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_geo_pincode_trgm ON geo_nodes USING gin (pincode gin_trgm_ops);

-- 2. Gram Panchayat <-> Revenue Village Links
CREATE TABLE IF NOT EXISTS panchayat_village_links (
  id BIGSERIAL PRIMARY KEY,
  panchayat_node_id BIGINT NOT NULL REFERENCES geo_nodes(id) ON DELETE CASCADE,
  village_node_id BIGINT NOT NULL REFERENCES geo_nodes(id) ON DELETE CASCADE,
  is_headquarters BOOLEAN DEFAULT FALSE,
  UNIQUE (panchayat_node_id, village_node_id)
);

-- 3. Projects linked to geo_nodes
CREATE TABLE IF NOT EXISTS projects (
  id BIGSERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  rera_no TEXT,
  approval_type TEXT DEFAULT 'DTCP/VMRDA/HMDA',
  geo_node_id BIGINT REFERENCES geo_nodes(id) ON DELETE SET NULL,
  base_rate_sqft NUMERIC(12,2) DEFAULT 1850,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 4. Plots / Inventory with Atomic Hold support
CREATE TABLE IF NOT EXISTS plots (
  id TEXT PRIMARY KEY,
  project_id BIGINT REFERENCES projects(id) ON DELETE CASCADE,
  sqft NUMERIC(10,2) NOT NULL DEFAULT 1800,
  rate_sqft NUMERIC(12,2) NOT NULL DEFAULT 1850,
  facing TEXT DEFAULT 'East',
  status TEXT NOT NULL DEFAULT 'available', -- available, hold, sold, mortgage_locked
  held_by_name TEXT,
  held_by_phone TEXT,
  hold_until TIMESTAMPTZ,
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Atomic Plot Hold RPC (prevents race conditions between two buyers)
CREATE OR REPLACE FUNCTION atomic_hold_plot(
  p_plot_id TEXT,
  p_buyer_name TEXT,
  p_buyer_phone TEXT,
  p_hours INT DEFAULT 24
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_plot plots%ROWTYPE;
BEGIN
  -- Lock the row exclusively
  SELECT * INTO v_plot FROM plots WHERE id = p_plot_id FOR UPDATE;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'message', 'Plot not found');
  END IF;

  -- Auto-release expired hold
  IF v_plot.status = 'hold' AND v_plot.hold_until IS NOT NULL AND v_plot.hold_until < now() THEN
    v_plot.status := 'available';
  END IF;

  IF v_plot.status <> 'available' THEN
    RETURN jsonb_build_object('ok', false, 'message', 'Plot is currently ' || v_plot.status);
  END IF;

  UPDATE plots
  SET status = 'hold',
      held_by_name = p_buyer_name,
      held_by_phone = p_buyer_phone,
      hold_until = now() + make_interval(hours => p_hours),
      updated_at = now()
  WHERE id = p_plot_id;

  RETURN jsonb_build_object(
    'ok', true,
    'plot_id', p_plot_id,
    'hold_until', now() + make_interval(hours => p_hours)
  );
END;
$$;

-- 5. Full App State Snapshot (Cloud Sync for PWA)
CREATE TABLE IF NOT EXISTS app_state_snapshot (
  state_key TEXT PRIMARY KEY,
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 6. Server-Side PIN-Hashed Role Credentials
CREATE TABLE IF NOT EXISTS panel_role_credentials (
  panel_id TEXT PRIMARY KEY,
  role_user TEXT NOT NULL,
  pin_hash TEXT NOT NULL,
  open_access BOOLEAN DEFAULT FALSE,
  is_active BOOLEAN DEFAULT TRUE,
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Helper: Verify Panel PIN using bcrypt (crypt)
CREATE OR REPLACE FUNCTION verify_panel_pin(
  p_panel_id TEXT,
  p_role_user TEXT,
  p_pin TEXT
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_cred panel_role_credentials%ROWTYPE;
BEGIN
  SELECT * INTO v_cred
  FROM panel_role_credentials
  WHERE panel_id = p_panel_id AND is_active = TRUE;

  IF NOT FOUND THEN
    RETURN FALSE;
  END IF;

  IF v_cred.open_access THEN
    RETURN TRUE;
  END IF;

  IF v_cred.role_user = p_role_user AND v_cred.pin_hash = crypt(p_pin, v_cred.pin_hash) THEN
    INSERT INTO panel_auth_audit(panel_id, actor, action) VALUES (p_panel_id, p_role_user, 'RPC_LOGIN_SUCCESS');
    RETURN TRUE;
  END IF;

  INSERT INTO panel_auth_audit(panel_id, actor, action) VALUES (p_panel_id, p_role_user, 'RPC_LOGIN_FAILED');
  RETURN FALSE;
END;
$$;

-- 7. Auth Audit Log
CREATE TABLE IF NOT EXISTS panel_auth_audit (
  id BIGSERIAL PRIMARY KEY,
  panel_id TEXT NOT NULL,
  actor TEXT,
  action TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Seed Default Hashed Credentials (change PINs after login!)
INSERT INTO panel_role_credentials (panel_id, role_user, pin_hash, open_access) VALUES
  ('buyer',      'buyer',     crypt('1111', gen_salt('bf')), TRUE),
  ('owner',      'owner01',   crypt('2222', gen_salt('bf')), FALSE),
  ('advisor',    'cp01',      crypt('3333', gen_salt('bf')), FALSE),
  ('academy',    'lms01',     crypt('4444', gen_salt('bf')), FALSE),
  ('telecaller', 'caller01',  crypt('5555', gen_salt('bf')), FALSE),
  ('siteops',    'site01',    crypt('6666', gen_salt('bf')), FALSE),
  ('legal',      'legal01',   crypt('7777', gen_salt('bf')), FALSE),
  ('builder',    'builder01', crypt('8888', gen_salt('bf')), FALSE),
  ('superadmin', 'admin',     crypt('9999', gen_salt('bf')), FALSE)
ON CONFLICT (panel_id) DO NOTHING;

-- RLS Policies
ALTER TABLE geo_nodes ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE plots ENABLE ROW LEVEL SECURITY;
ALTER TABLE app_state_snapshot ENABLE ROW LEVEL SECURITY;
ALTER TABLE panel_auth_audit ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read geo_nodes" ON geo_nodes FOR SELECT TO anon, authenticated USING (is_active = true);
CREATE POLICY "Public read projects" ON projects FOR SELECT TO anon, authenticated USING (is_active = true);
CREATE POLICY "Public read plots" ON plots FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Allow anon read write app_state_snapshot" ON app_state_snapshot FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Allow insert audit" ON panel_auth_audit FOR INSERT TO anon, authenticated WITH CHECK (true);
