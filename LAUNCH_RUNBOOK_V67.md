# BhuVetra OS v67 — Live & Launch Runbook

## 1. Repository Upload (GitHub `main` branch)
- Extract `bhuvetra-os-v67-live-launch.zip` and replace root files.
- Keep your existing 7 brand PNG assets (`favicon-32.png`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, `emblem-shield.png`, `logo-horizontal.png`, `logo-vertical.png`).

## 2. Supabase SQL Execution Order
1. `schema_production_v19.sql`
2. `bhuvetra_v46_all_15_features.sql`
3. `v47_soft_duplicate_guard.sql`
4. `bhuvetra_v50_registrations_id_cards.sql`
5. `bhuvetra_v53_geo_nodes_seed.sql`
6. `bhuvetra_v55_geo_nodes_seed.sql`
7. `bhuvetra_v65_academy_sql.sql`
8. `bhuvetra_v67_live_launch.sql`
9. `v40_security.sql` (after Auth user UUID mapping in `org_members`)

## 3. Edge Function & Secrets
- Deploy `notify-lead-edge-function.ts` as `notify-lead`.
- Set `WHATSAPP_TOKEN` and `WHATSAPP_PHONE_ID` in Supabase Edge Function secrets.

## 4. Browser Cache Reset & Smoke Test
- Open Chrome -> **Site settings -> Clear & reset**, reload, verify footer shows **v67**.
- Test `9. Super Admin OS` (`admin` / `9999`): JWT login, Academy access toggles, PDF upload, Company About save, Push/Pull sync.
- Test `4. Academy (LMS)` (`lms01` / `4444`): unlocked modules, quizzes, study notes, access request, certificate print.
- Test `1. Buyer / NRI App`: LGD cascade, GPS Auto-Locate, 24-hr Atomic Hold, Cost Sheet/SRO/EMI, Company About & Platform About.
