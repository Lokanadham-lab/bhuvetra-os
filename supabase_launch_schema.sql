-- BhuVetra OS v69 Launch Schema (Supabase / PostgreSQL)
create table if not exists public.lgd_units (
  code text primary key,
  lgd_code text not null,
  unit_type text check (unit_type in ('state', 'ut')) not null,
  name text not null,
  payload jsonb not null,
  updated_at timestamptz default now()
);

create table if not exists public.atomic_holds (
  plot_id text primary key,
  org_id text not null,
  held_by text not null,
  expires_at timestamptz not null,
  created_at timestamptz default now()
);

create table if not exists public.leads_callbacks (
  id uuid primary key default gen_random_uuid(),
  org_id text not null,
  buyer_name text,
  phone text,
  zone_code text,
  status text default 'new',
  created_at timestamptz default now()
);
