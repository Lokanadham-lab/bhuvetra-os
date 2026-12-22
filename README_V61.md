# BhuVetra OS v61 Final — Deployment & Verification Guide

1. Extract `bhuvetra-os-v61-final.zip` and replace the root files in your `main` branch.
2. In Android Chrome, open **Site settings -> Clear & reset**, then reload (footer shows **v61**).
3. In Supabase SQL Editor, run in order:
   - `schema_production_v19.sql`
   - `bhuvetra_v46_all_15_features.sql`
   - `v47_soft_duplicate_guard.sql`
   - `bhuvetra_v50_registrations_id_cards.sql`
   - `bhuvetra_v53_geo_nodes_seed.sql`
   - `bhuvetra_v55_geo_nodes_seed.sql`
   - `v40_security.sql` (after field testing & Auth user mapping)
4. For full national LGD villages/wards, run `import_lgd_csv_to_sql.py` in batches.
