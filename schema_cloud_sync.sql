-- Run this once in Supabase SQL Editor for BhuVetra Full Cloud Sync
CREATE TABLE IF NOT EXISTS app_state_snapshot (
  state_key TEXT PRIMARY KEY,
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE app_state_snapshot ENABLE ROW LEVEL SECURITY;

-- Demo/PWA open policy (for production, restrict with auth.uid() / org_id)
CREATE POLICY "Allow anon read write app_state_snapshot"
ON app_state_snapshot FOR ALL
TO anon, authenticated
USING (true)
WITH CHECK (true);

-- Ensure public read for LGD geo_nodes
ALTER TABLE IF EXISTS geo_nodes ENABLE ROW LEVEL SECURITY;
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_tables WHERE tablename = 'geo_nodes') THEN
    CREATE POLICY "Public read geo_nodes"
    ON geo_nodes FOR SELECT
    TO anon, authenticated
    USING (is_active = true);
  END IF;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
