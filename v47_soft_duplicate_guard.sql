-- BhuVetra OS v47 — Soft Duplicate Flagging Helper (Non-Blocking)
DROP INDEX IF EXISTS public.uq_props_dup_guard;
CREATE INDEX IF NOT EXISTS idx_props_survey_lookup
  ON public.properties (org_id, district_name, lower(trim(survey_no)))
  WHERE survey_no <> '';
