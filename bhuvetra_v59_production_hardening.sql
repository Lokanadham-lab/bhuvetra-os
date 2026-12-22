-- =====================================================================
-- BhuVetra OS v59 — Non-destructive Production Hardening
-- Apply AFTER taking a Supabase project backup. Never drops business rows.
-- Requires Supabase Auth users and explicit role credential rotation.
-- =====================================================================
BEGIN;

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1) Immutable pre-migration backup of the existing snapshot rows.
CREATE TABLE IF NOT EXISTS app_state_snapshot_v59_backup
  (LIKE app_state_snapshot INCLUDING ALL);
INSERT INTO app_state_snapshot_v59_backup
SELECT * FROM app_state_snapshot
ON CONFLICT (state_key) DO NOTHING;

-- Back up role credentials before disabling known demo PINs.
CREATE TABLE IF NOT EXISTS panel_role_credentials_v59_backup
  (LIKE panel_role_credentials INCLUDING ALL);
INSERT INTO panel_role_credentials_v59_backup
SELECT * FROM panel_role_credentials
ON CONFLICT (panel_id) DO NOTHING;

ALTER TABLE app_state_snapshot_v59_backup ENABLE ROW LEVEL SECURITY;
ALTER TABLE panel_role_credentials_v59_backup ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE app_state_snapshot_v59_backup FROM PUBLIC, anon, authenticated;
REVOKE ALL ON TABLE panel_role_credentials_v59_backup FROM PUBLIC, anon, authenticated;

-- Preserve existing snapshot rows, but require authenticated access.
ALTER TABLE app_state_snapshot
  ADD COLUMN IF NOT EXISTS owner_user_id UUID REFERENCES auth.users(id);

ALTER TABLE app_state_snapshot ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow anon read write app_state_snapshot" ON app_state_snapshot;
DROP POLICY IF EXISTS "Auth snapshot access" ON app_state_snapshot;
DROP POLICY IF EXISTS "v59 snapshot owner access" ON app_state_snapshot;
CREATE POLICY "v59 snapshot owner access"
  ON app_state_snapshot FOR ALL TO authenticated
  USING (owner_user_id = auth.uid())
  WITH CHECK (owner_user_id = auth.uid());

-- Legacy rows are intentionally retained with owner_user_id NULL.
-- A project admin must map each legacy row to its rightful auth user before restore.

-- 2) Login throttling state. No client policies: only SECURITY DEFINER RPC uses it.
CREATE TABLE IF NOT EXISTS panel_login_attempts (
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  attempted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  succeeded BOOLEAN NOT NULL DEFAULT FALSE
);
CREATE INDEX IF NOT EXISTS idx_panel_login_attempts_user_time
  ON panel_login_attempts(user_id, attempted_at DESC);
ALTER TABLE panel_login_attempts ENABLE ROW LEVEL SECURITY;

-- Disable only the known v19 demo credentials if their hashes still match.
-- Already-rotated credentials are not modified. Buyer open access is disabled.
UPDATE public.panel_role_credentials
SET is_active = FALSE, open_access = FALSE, updated_at = now()
WHERE (panel_id, role_user) IN (
  ('buyer','buyer'), ('owner','owner01'), ('advisor','cp01'),
  ('academy','lms01'), ('telecaller','caller01'), ('siteops','site01'),
  ('legal','legal01'), ('builder','builder01'), ('superadmin','admin')
)
AND pin_hash = crypt(
  CASE panel_id
    WHEN 'buyer' THEN '1111' WHEN 'owner' THEN '2222'
    WHEN 'advisor' THEN '3333' WHEN 'academy' THEN '4444'
    WHEN 'telecaller' THEN '5555' WHEN 'siteops' THEN '6666'
    WHEN 'legal' THEN '7777' WHEN 'builder' THEN '8888'
    WHEN 'superadmin' THEN '9999'
  END,
  pin_hash
);

-- 3) Harden RPC functions: fixed search_path, authenticated-only execution,
-- org-role mapping, bounded input validation, and no anon/public execution.
CREATE OR REPLACE FUNCTION atomic_hold_plot(
  p_plot_id TEXT,
  p_buyer_name TEXT,
  p_buyer_phone TEXT,
  p_hours INT DEFAULT 24
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_plot plots%ROWTYPE;
  v_until TIMESTAMPTZ;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Authentication required' USING ERRCODE = '42501';
  END IF;
  IF p_plot_id IS NULL OR length(trim(p_plot_id)) = 0
     OR p_buyer_name IS NULL OR length(trim(p_buyer_name)) = 0
     OR p_hours IS NULL OR p_hours < 1 OR p_hours > 72 THEN
    RAISE EXCEPTION 'Invalid hold request' USING ERRCODE = '22023';
  END IF;

  SELECT * INTO v_plot FROM public.plots WHERE id = p_plot_id FOR UPDATE;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'message', 'Plot not found');
  END IF;

  IF v_plot.status = 'hold' AND v_plot.hold_until IS NOT NULL
     AND v_plot.hold_until < now() THEN
    UPDATE public.plots
      SET status = 'available', held_by_name = NULL, held_by_phone = NULL,
          hold_until = NULL, updated_at = now()
      WHERE id = p_plot_id;
    v_plot.status := 'available';
  END IF;

  IF v_plot.status <> 'available' THEN
    RETURN jsonb_build_object('ok', false, 'message', 'Plot is currently ' || v_plot.status);
  END IF;

  v_until := now() + make_interval(hours => p_hours);
  UPDATE public.plots
    SET status = 'hold', held_by_name = trim(p_buyer_name),
        held_by_phone = NULLIF(trim(coalesce(p_buyer_phone, '')), ''),
        hold_until = v_until, updated_at = now()
    WHERE id = p_plot_id;

  RETURN jsonb_build_object('ok', true, 'plot_id', p_plot_id, 'hold_until', v_until);
END;
$$;

CREATE OR REPLACE FUNCTION verify_panel_pin(
  p_panel_id TEXT,
  p_role_user TEXT,
  p_pin TEXT
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_cred public.panel_role_credentials%ROWTYPE;
  v_role_code TEXT;
  v_attempts BIGINT;
  v_ok BOOLEAN := FALSE;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Supabase Auth sign-in required' USING ERRCODE = '42501';
  END IF;

  SELECT count(*) INTO v_attempts
    FROM public.panel_login_attempts
    WHERE user_id = auth.uid()
      AND attempted_at > now() - interval '15 minutes';
  IF v_attempts >= 5 THEN
    RAISE EXCEPTION 'Too many role login attempts. Try again later.'
      USING ERRCODE = 'P0001';
  END IF;

  IF p_panel_id IS NOT NULL THEN
    SELECT role_code INTO v_role_code
      FROM public.org_members WHERE user_id = auth.uid();
  END IF;

  IF p_panel_id IS NOT NULL AND p_role_user IS NOT NULL
     AND p_pin IS NOT NULL AND length(p_pin) >= 8 AND length(p_pin) <= 128
     AND v_role_code = CASE p_panel_id
       WHEN 'buyer' THEN 'BUYER_NRI'
       WHEN 'owner' THEN 'LAND_OWNER'
       WHEN 'advisor' THEN 'CHANNEL_PARTNER'
       WHEN 'academy' THEN 'ACADEMY_LEARNER'
       WHEN 'telecaller' THEN 'TELECALLER_AI'
       WHEN 'siteops' THEN 'SITE_OPS'
       WHEN 'legal' THEN 'LEGAL_REGISTRY'
       WHEN 'builder' THEN 'BUILDER_ADMIN'
       WHEN 'superadmin' THEN 'SUPER_ADMIN'
       ELSE NULL END THEN
    SELECT * INTO v_cred
      FROM public.panel_role_credentials
      WHERE panel_id = p_panel_id AND is_active = TRUE;
    IF FOUND AND NOT v_cred.open_access
       AND v_cred.role_user = p_role_user
       AND v_cred.pin_hash = crypt(p_pin, v_cred.pin_hash) THEN
      v_ok := TRUE;
    END IF;
  END IF;

  INSERT INTO public.panel_login_attempts(user_id, succeeded)
    VALUES (auth.uid(), v_ok);
  INSERT INTO public.panel_auth_audit(panel_id, actor, action)
    VALUES (coalesce(p_panel_id, 'unknown'), coalesce(p_role_user, 'unknown'),
            CASE WHEN v_ok THEN 'RPC_LOGIN_SUCCESS' ELSE 'RPC_LOGIN_FAILED' END);
  RETURN v_ok;
END;
$$;

REVOKE ALL ON FUNCTION public.atomic_hold_plot(TEXT,TEXT,TEXT,INT) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.verify_panel_pin(TEXT,TEXT,TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.atomic_hold_plot(TEXT,TEXT,TEXT,INT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.verify_panel_pin(TEXT,TEXT,TEXT) TO authenticated;

-- 3) Prevent direct anonymous access to business inventory and sensitive auth tables.
ALTER TABLE plots ENABLE ROW LEVEL SECURITY;
ALTER TABLE panel_role_credentials ENABLE ROW LEVEL SECURITY;
ALTER TABLE panel_auth_audit ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read plots" ON plots;
DROP POLICY IF EXISTS "v59 authenticated plot read" ON plots;
CREATE POLICY "v59 authenticated plot read"
  ON plots FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Allow insert audit" ON panel_auth_audit;
DROP POLICY IF EXISTS "v59 audit read own" ON panel_auth_audit;
CREATE POLICY "v59 audit read own"
  ON panel_auth_audit FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.org_members m
    WHERE m.user_id = auth.uid()
      AND (m.role_code = 'SUPER_ADMIN' OR m.role_code = 'BUILDER_ADMIN')
  ));

DROP POLICY IF EXISTS "v59 credentials no direct access" ON panel_role_credentials;
-- No direct table policies: credentials are accessed only through SECURITY DEFINER RPC.

COMMIT;

-- POST-MIGRATION MANUAL TASKS (do not skip):
-- A. Create Supabase Auth users for each operator.
-- B. Populate org_members with the correct role_code and org_id.
-- C. Rotate every seeded/default PIN to a unique secret of at least 8 chars.
-- D. Assign owner_user_id on each legacy snapshot row only after verifying ownership:
--    UPDATE app_state_snapshot SET owner_user_id = '<AUTH_USER_UUID>'
--    WHERE state_key = '<VERIFIED_STATE_KEY>' AND owner_user_id IS NULL;
-- E. Verify policies/RPCs with anon and authenticated test accounts.
-- F. The browser application must sign in with Supabase Auth before role RPC, sync or hold.
