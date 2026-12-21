-- =====================================================================
-- BhuVetra OS v46 — All 15 Enterprise Features Schema (ORG-01)
-- =====================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Centralized Property Database + District-wise Search + Duplicate Guard
CREATE TABLE IF NOT EXISTS public.properties (
  id TEXT PRIMARY KEY,
  org_id TEXT NOT NULL DEFAULT 'ORG-01',
  category TEXT NOT NULL CHECK (category IN (
    'plots','apartments','villas','independent','commercial','farmlands','rentals'
  )),
  title TEXT NOT NULL,
  state_name TEXT DEFAULT 'Andhra Pradesh',
  district_name TEXT NOT NULL,
  mandal_name TEXT DEFAULT '',
  village_name TEXT DEFAULT '',
  pincode TEXT DEFAULT '',
  survey_no TEXT DEFAULT '',
  lp_rera_no TEXT DEFAULT '',
  area_label TEXT DEFAULT '',
  price_label TEXT DEFAULT '',
  price_value NUMERIC(14,2) DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'verified',
  owner_id UUID,
  is_duplicate_flagged BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_props_org_district ON public.properties (org_id, district_name, category);
CREATE UNIQUE INDEX IF NOT EXISTS uq_props_dup_guard
  ON public.properties (org_id, district_name, lower(trim(survey_no)))
  WHERE survey_no <> '';

-- 2. Buyer, Seller & Agent KYC Verification
CREATE TABLE IF NOT EXISTS public.kyc_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id TEXT NOT NULL DEFAULT 'ORG-01',
  user_id UUID,
  party_type TEXT NOT NULL CHECK (party_type IN ('BUYER','SELLER','AGENT_CP')),
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT DEFAULT '',
  rera_id TEXT DEFAULT '',
  pan_verified BOOLEAN DEFAULT FALSE,
  kyc_status TEXT NOT NULL DEFAULT 'PENDING' CHECK (kyc_status IN ('PENDING','VERIFIED','REJECTED','SUSPENDED')),
  verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 3. Property Document Vault (with Expiry Alerts)
CREATE TABLE IF NOT EXISTS public.property_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id TEXT NOT NULL DEFAULT 'ORG-01',
  property_id TEXT REFERENCES public.properties(id) ON DELETE CASCADE,
  doc_type TEXT NOT NULL,
  ref_no TEXT NOT NULL,
  storage_path TEXT DEFAULT '',
  expiry_date DATE,
  status TEXT NOT NULL DEFAULT 'VERIFIED',
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 4. Automated Lead Assignment & SLA Routing
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS org_id TEXT DEFAULT 'ORG-01';
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS district_name TEXT DEFAULT '';
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS assigned_agent TEXT DEFAULT '';
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS assignment_mode TEXT DEFAULT 'AUTO_ROUND_ROBIN';

-- 5. Commission Ledger + Clawback
ALTER TABLE public.commissions ADD COLUMN IF NOT EXISTS org_id TEXT DEFAULT 'ORG-01';
ALTER TABLE public.commissions ADD COLUMN IF NOT EXISTS kyc_cleared BOOLEAN DEFAULT FALSE;
ALTER TABLE public.commissions ADD COLUMN IF NOT EXISTS payout_status TEXT DEFAULT 'PENDING';

-- 6. Disputes & Fraud Risk Alerts
ALTER TABLE public.disputes ADD COLUMN IF NOT EXISTS org_id TEXT DEFAULT 'ORG-01';
ALTER TABLE public.disputes ADD COLUMN IF NOT EXISTS evidence_url TEXT DEFAULT '';

CREATE TABLE IF NOT EXISTS public.fraud_risk_alerts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id TEXT NOT NULL DEFAULT 'ORG-01',
  alert_type TEXT NOT NULL,
  severity TEXT NOT NULL DEFAULT 'HIGH',
  ref_value TEXT NOT NULL,
  details TEXT DEFAULT '',
  resolved BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 7. WhatsApp Notification Outbox
CREATE TABLE IF NOT EXISTS public.whatsapp_notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id TEXT NOT NULL DEFAULT 'ORG-01',
  recipient_phone TEXT NOT NULL DEFAULT '917013094050',
  template_name TEXT NOT NULL,
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  delivery_status TEXT NOT NULL DEFAULT 'QUEUED',
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 8. Immutable Audit Trail (Append-Only)
CREATE TABLE IF NOT EXISTS public.audit_trail (
  id BIGSERIAL PRIMARY KEY,
  org_id TEXT NOT NULL DEFAULT 'ORG-01',
  actor_email TEXT DEFAULT '',
  role_code TEXT DEFAULT '',
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  action TEXT NOT NULL,
  meta JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 9. Backup & Recovery Snapshots Log
CREATE TABLE IF NOT EXISTS public.backup_snapshots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id TEXT NOT NULL DEFAULT 'ORG-01',
  label TEXT NOT NULL,
  source_mode TEXT NOT NULL DEFAULT 'AUTH_JWT',
  row_counts JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS on new tables (ORG-01 / Authenticated)
ALTER TABLE public.properties ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.kyc_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.property_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fraud_risk_alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.whatsapp_notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_trail ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.backup_snapshots ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Org properties access" ON public.properties;
CREATE POLICY "Org properties access" ON public.properties
  FOR ALL TO authenticated
  USING (org_id = current_org_id() OR current_role_code() = 'SUPER_ADMIN')
  WITH CHECK (org_id = current_org_id() OR current_role_code() = 'SUPER_ADMIN');

DROP POLICY IF EXISTS "Org kyc access" ON public.kyc_profiles;
CREATE POLICY "Org kyc access" ON public.kyc_profiles
  FOR ALL TO authenticated
  USING (org_id = current_org_id() OR current_role_code() = 'SUPER_ADMIN')
  WITH CHECK (org_id = current_org_id() OR current_role_code() = 'SUPER_ADMIN');

DROP POLICY IF EXISTS "Org docs access" ON public.property_documents;
CREATE POLICY "Org docs access" ON public.property_documents
  FOR ALL TO authenticated
  USING (org_id = current_org_id() OR current_role_code() = 'SUPER_ADMIN')
  WITH CHECK (org_id = current_org_id() OR current_role_code() = 'SUPER_ADMIN');

DROP POLICY IF EXISTS "Org fraud alerts access" ON public.fraud_risk_alerts;
CREATE POLICY "Org fraud alerts access" ON public.fraud_risk_alerts
  FOR ALL TO authenticated
  USING (org_id = current_org_id() OR current_role_code() = 'SUPER_ADMIN')
  WITH CHECK (org_id = current_org_id() OR current_role_code() = 'SUPER_ADMIN');

DROP POLICY IF EXISTS "Org wa notifications access" ON public.whatsapp_notifications;
CREATE POLICY "Org wa notifications access" ON public.whatsapp_notifications
  FOR ALL TO authenticated
  USING (org_id = current_org_id() OR current_role_code() = 'SUPER_ADMIN')
  WITH CHECK (org_id = current_org_id() OR current_role_code() = 'SUPER_ADMIN');

DROP POLICY IF EXISTS "Org audit read" ON public.audit_trail;
CREATE POLICY "Org audit read" ON public.audit_trail
  FOR SELECT TO authenticated
  USING (org_id = current_org_id() OR current_role_code() = 'SUPER_ADMIN');

DROP POLICY IF EXISTS "Org audit insert" ON public.audit_trail;
CREATE POLICY "Org audit insert" ON public.audit_trail
  FOR INSERT TO authenticated
  WITH CHECK (org_id = current_org_id() OR current_role_code() = 'SUPER_ADMIN');

DROP POLICY IF EXISTS "Org backups access" ON public.backup_snapshots;
CREATE POLICY "Org backups access" ON public.backup_snapshots
  FOR ALL TO authenticated
  USING (org_id = current_org_id() OR current_role_code() = 'SUPER_ADMIN')
  WITH CHECK (org_id = current_org_id() OR current_role_code() = 'SUPER_ADMIN');
