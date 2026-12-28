-- 0002_tighten_admin_profiles.sql (2026-12-28)
--
-- admin_profiles exposed emails + roles to anon via a leftover
-- "Public read" policy. Nothing needs it public: verifyAdmin
-- (api/_utils/auth.js) reads it with the service role key, which
-- bypasses RLS entirely. Drop the public policy; server-side reads
-- keep working.

DROP POLICY IF EXISTS "Public read admin_profiles" ON admin_profiles;