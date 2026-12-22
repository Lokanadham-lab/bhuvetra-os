-- BhuVetra v59 Admin Setup Template
-- Replace placeholders with verified values. Run only after creating Auth users.
-- Do not commit real passwords, PINs, UUIDs, or secrets to source control.

-- 1) Map Supabase Auth user IDs to organization and role.
-- INSERT INTO public.org_members(user_id, org_id, role_code)
-- VALUES ('<AUTH_USER_UUID>', '<ORG_ID>', 'SUPER_ADMIN')
-- ON CONFLICT (user_id) DO UPDATE
-- SET org_id = EXCLUDED.org_id, role_code = EXCLUDED.role_code;

-- 2) Set a new unique PIN (minimum 8 characters) for a role.
-- Use a password manager. Never reuse v58 demo PINs.
-- UPDATE public.panel_role_credentials
-- SET role_user = '<NEW_ROLE_USER>',
--     pin_hash = crypt('<UNIQUE_PIN_8_CHARS_OR_LONGER>', gen_salt('bf')),
--     open_access = FALSE,
--     is_active = TRUE,
--     updated_at = now()
-- WHERE panel_id = 'superadmin';

-- Repeat for each panel_id:
-- buyer, owner, advisor, academy, telecaller, siteops, legal, builder, superadmin.

-- 3) Assign ownership of a legacy snapshot only after independently verifying
--    who owns the data. Never assign all legacy rows to the first admin by default.
-- UPDATE public.app_state_snapshot
-- SET owner_user_id = '<VERIFIED_AUTH_USER_UUID>'
-- WHERE state_key = '<VERIFIED_STATE_KEY>' AND owner_user_id IS NULL;

-- 4) Confirm no legacy snapshots were lost.
-- SELECT state_key, updated_at, owner_user_id
-- FROM public.app_state_snapshot ORDER BY state_key;
-- SELECT state_key, updated_at
-- FROM public.app_state_snapshot_v59_backup ORDER BY state_key;
