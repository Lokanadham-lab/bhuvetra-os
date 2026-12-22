-- BhuVetra OS Multi-Tenant Company Plot Inventory & Lead Pipeline Schema
create table if not exists public.org_plots (
  org_id text not null,
  plot_id text not null,
  area_yd numeric not null default 200,
  rate numeric not null default 1850,
  status text not null default 'available',
  updated_at timestamptz not null default now(),
  primary key (org_id, plot_id)
);

grant usage on schema public to anon;
grant select, insert, update, delete on public.org_plots to anon;
grant update on public.leads_callbacks to anon;

alter table public.org_plots enable row level security;
drop policy if exists "anon_all_org_plots" on public.org_plots;
create policy "anon_all_org_plots" on public.org_plots
  for all to anon using (true) with check (true);
