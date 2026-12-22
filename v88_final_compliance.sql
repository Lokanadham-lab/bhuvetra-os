-- BhuVetra OS v94 — Compliance Logs, org_plots & Zero-Anon RLS Reference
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

create table if not exists public.org_plots (
  org_id text not null,
  plot_id text not null,
  area_yd numeric not null default 200,
  rate numeric not null default 1850,
  status text not null default 'available',
  updated_at timestamptz not null default now(),
  primary key (org_id, plot_id)
);
