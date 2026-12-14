-- Create / promote the platform admin.
-- Run in the Supabase SQL editor (service role context).
--
-- Option A (recommended): Dashboard > Authentication > Users > "Add user"
--   email: admin@carmandi.com, choose a strong password, tick "Auto Confirm User".
-- Option B: sign up at /signup, then confirm the email.
-- Then run this to grant the admin role (the role-guard trigger only allows
-- role changes from a privileged connection, which the SQL editor is).

update public.profiles
set role = 'admin', is_verified = true
where email = 'admin@carmandi.com';

-- Verify
select id, email, role from public.profiles where role = 'admin';
