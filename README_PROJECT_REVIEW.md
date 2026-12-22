# BhuVetra OS v58 — Complete Project Review & File Inventory

## 1. Frontend PWA Files
- `index.html`: Entry HTML referencing `./styles.css`, `./manifest.json`, brand PNGs, and `./app.js?v=58`.
- `manifest.json`: PWA metadata and icon declarations.
- `styles.css`: Responsive layout, role badges, plot grid, footer, and theme variables.
- `app.js`: 9 role-isolated panels, per-role PIN/RPC login, Supabase Auth JWT support, multi-tenant `org_id` isolation, atomic plot holds, printable slips/brochures, and v58 consolidated LGD cascade (`geo_nodes` DB-first + local fallback).
- `sw.js`: Service Worker (`bhuvetra-os-v58-hybrid-20261221`) with cache-busting and offline fallback.

## 2. Brand & PWA Assets (PNG)
- `favicon-32.png` (32x32)
- `apple-touch-icon.png` (180x180)
- `icon-192.png` (192x192)
- `icon-512.png` (512x512)
- `emblem-shield.png` (256x256)
- `logo-horizontal.png` (600x140)
- `logo-vertical.png` (320x320)

## 3. LGD Hierarchy & Bulk Import Tooling
- `lgd_india_full.json`: 36 States/UTs + AP 26 districts + TS/major districts, mandals, revenue villages, gram panchayats, cities, and wards.
- `ap_ts_lgd_sample.csv`: Sample CSV template for importing sub-districts and wards.
- `import_lgd_csv_to_sql.py`: CLI script generating chunked `INSERT ... ON CONFLICT DO NOTHING` SQL batch files.

## 4. Reference & Domain JSONs
- `glossary.json`: Bilingual (EN/TE) real estate & legal glossary.
- `india_units_and_terms.json`: Indian land measurement conversions (Sq.Ft, Sq.Yd/Gajam, Sq.M, Cent, Guntha, Ankanam, Acre, Hectare).

## 5. Supabase SQL Schemas & Seeds (Recommended Order)
1. `schema_production_v19.sql`
2. `bhuvetra_v46_all_15_features.sql`
3. `v47_soft_duplicate_guard.sql`
4. `bhuvetra_v50_registrations_id_cards.sql`
5. `bhuvetra_v53_geo_nodes_seed.sql`
6. `bhuvetra_v55_geo_nodes_seed.sql`
7. `v40_security.sql` (apply after field testing and Auth user mapping)

## 6. Edge Functions
- `notify-lead-edge-function.ts`: Deno Edge Function for lead notifications / WhatsApp alerts.

## Notes on Remaining Gaps
- Full national LGD village/ward datasets (hundreds of thousands of rows) are too large for client bundles and should be imported in batches into `public.geo_nodes`.
- Review RLS policies before production launch so anonymous access is restricted where required.
