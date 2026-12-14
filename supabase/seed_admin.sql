-- Create / promote the platform admin.
-- Run in the Supabase SQL editor AFTER migrations 001, 002 (service-role context).
--
-- 1) Dashboard > Authentication > Users > "Add user"
--      email: admin@carmandi.com, a strong password, tick "Auto Confirm User".
--    (or sign up at /signup and confirm the email)
-- 2) Run this script. It also works if the auth user already existed before the
--    profiles table did (the sign-up trigger only fires for NEW users).
-- 3) Sign in at /admin-login.
--
-- To use a different admin email, change it in BOTH places below.

insert into public.profiles (id, email, phone, name, role, is_verified)
select u.id, u.email, u.phone, coalesce(u.raw_user_meta_data->>'full_name', 'Admin'), 'admin', true
from auth.users u
where u.email = 'admin@carmandi.com'
on conflict (id) do update
set role = 'admin', is_verified = true;

-- Give every other existing auth user a normal profile if they don't have one yet.
insert into public.profiles (id, email, phone, name, role)
select u.id, u.email, u.phone, coalesce(u.raw_user_meta_data->>'full_name', 'User'), 'buyer'
from auth.users u
where not exists (select 1 from public.profiles p where p.id = u.id);

-- Verify (should show your admin row)
select id, email, role from public.profiles where role = 'admin';
