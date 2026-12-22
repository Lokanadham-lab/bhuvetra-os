-- BhuVetra OS v88 Final Compliance Logs & Sovereign Handover Audit
create table if not exists public.panel_compliance_logs (
  id bigserial primary key,
  org_id text not null,
  panel_key text not null,
  compliance_flag text not null default 'VERIFIED',
  sla_minutes int not null default 15,
  note text,
  created_at timestamptz not null default now()
);

create index if not exists idx_panel_compliance_org on public.panel_compliance_logs (org_id, created_at desc);
