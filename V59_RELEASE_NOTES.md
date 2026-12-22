# BhuVetra OS v59 — Complete Upgrade (Preserve Data)

## What changed
- Removed client-side PIN fallback as an authorization path. Role login now requires a live Supabase Auth session and the `verify_panel_pin` RPC.
- Plot holds now fail closed: the browser changes a plot to `hold` only after the server RPC returns `{ok:true}`.
- Cloud badge wording no longer equates a configured URL/key with a verified connection.
- Cloud snapshot sync/restore requires a Supabase Auth session and scopes snapshots by `owner_user_id`.
- Added `bhuvetra_v59_production_hardening.sql`, a non-destructive migration that backs up existing snapshot rows and role credentials, adds owner scoping, hardens RPC execution, and removes anonymous direct plot/snapshot access.

## Preserve-data deployment order
1. Keep the original v58 ZIP unchanged.
2. Take a full Supabase database backup using Supabase Dashboard before running SQL.
3. Inspect and apply the existing migrations in their documented order for the current database. Do not blindly replay old seed files.
4. Apply `bhuvetra_v59_production_hardening.sql` in Supabase SQL Editor.
5. Create Supabase Auth users and populate `org_members` with verified user IDs and correct roles.
6. Use `bhuvetra_v59_admin_setup_template.sql` to rotate every role PIN to a unique secret of at least 8 characters. The migration disables known v19 demo PIN hashes and buyer open access.
7. Map each existing `app_state_snapshot` row to its verified owner by setting `owner_user_id`. Existing rows are preserved with NULL owner until this explicit mapping.
8. Test using separate anon, authenticated non-member, and authorized role accounts.

## Important deployment constraints
- This ZIP does not contain Supabase project credentials or a live database connection. The migration has NOT been run against the user's project.
- Legacy snapshot rows remain intact in `app_state_snapshot_v59_backup` and in the original table. They are intentionally inaccessible to normal users until ownership is verified and mapped.
- This browser app's role PIN check is an additional application gate, not a replacement for Supabase Auth. Production access control must be enforced by RLS and server-side role membership.
- Existing relational tables and data are not automatically backfilled from the JSON snapshot. No rows are deleted by this migration.
- The existing application has extensive inline HTML rendering and a broad JSON snapshot architecture. This release does not claim that every screen or workflow has passed end-to-end testing.

## Validation performed in this build
- JavaScript syntax check (Node.js).
- ZIP integrity test.
- SQL static checks for transaction boundaries, RLS, function grants/revokes, rate limiting, and backup-before-policy sequence.
- Asset reference inventory.
- Not performed: live Supabase execution, browser/device E2E, concurrency testing against production, authentication-provider configuration, real-world data migration rehearsal.

## Rollback
Do not roll back by deleting data. Restore from the Supabase backup if a migration error occurs. The snapshot backup table is a second safety copy, not a substitute for a full project backup. Revert the deployed frontend to v58 only after confirming database policy compatibility; v58 contains insecure local role fallback and must not be used as a production security baseline.
