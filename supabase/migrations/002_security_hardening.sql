-- =================================================================================
-- 002 Security hardening
-- Closes client-side privilege escalation and policy bypasses found in review.
-- Run AFTER 001. Safe to re-run (policies/functions are dropped/replaced first).
-- Privileged writes (inspections, payments, bids, listing status) now happen only
-- via SECURITY DEFINER RPCs or the server's service-role client.
-- =================================================================================

-- ---------------------------------------------------------------------------------
-- Role helpers (SECURITY DEFINER so policies on profiles cannot recurse)
-- ---------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = public
AS $$
    SELECT EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin');
$$;

CREATE OR REPLACE FUNCTION public.is_staff()
RETURNS BOOLEAN
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = public
AS $$
    SELECT EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('admin', 'inspector'));
$$;

REVOKE EXECUTE ON FUNCTION public.is_admin() FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.is_staff() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_staff() TO authenticated;

-- ---------------------------------------------------------------------------------
-- PROFILES: no self-promotion, no public PII
-- ---------------------------------------------------------------------------------
DROP POLICY IF EXISTS "Public profiles are viewable by everyone" ON profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
DROP POLICY IF EXISTS "Admins can view all profiles" ON profiles;

CREATE POLICY "Users can view own profile" ON profiles FOR SELECT
    USING (auth.uid() = id);
CREATE POLICY "Admins can view all profiles" ON profiles FOR SELECT
    USING (public.is_admin());
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE
    USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- Block changes to privileged columns unless the caller is an admin or a
-- privileged connection (service role / migrations have no auth.uid()).
CREATE OR REPLACE FUNCTION public.protect_profile_privileged_columns()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    IF auth.uid() IS NOT NULL AND NOT public.is_admin() THEN
        IF NEW.id IS DISTINCT FROM OLD.id
           OR NEW.role IS DISTINCT FROM OLD.role
           OR NEW.is_verified IS DISTINCT FROM OLD.is_verified
           OR NEW.cnic_hash IS DISTINCT FROM OLD.cnic_hash
           OR NEW.email IS DISTINCT FROM OLD.email THEN
            RAISE EXCEPTION 'Not allowed to change protected profile fields'
                USING ERRCODE = '42501';
        END IF;
    END IF;
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS protect_profile_columns ON profiles;
CREATE TRIGGER protect_profile_columns
    BEFORE UPDATE ON profiles
    FOR EACH ROW EXECUTE FUNCTION public.protect_profile_privileged_columns();

-- Public-safe projection for showing sellers/bidders by name.
CREATE OR REPLACE VIEW public.public_profiles AS
    SELECT id, name, avatar_url, city FROM public.profiles;
GRANT SELECT ON public.public_profiles TO anon, authenticated;

-- The legacy "users" view ran with the owner's rights and bypassed RLS entirely.
-- Make it respect the caller's policies.
DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
        WHERE n.nspname = 'public' AND c.relname = 'users' AND c.relkind = 'v'
    ) THEN
        ALTER VIEW public.users SET (security_invoker = true);
    END IF;
END $$;

-- ---------------------------------------------------------------------------------
-- BIDS: only place_bid_atomic may create bids
-- ---------------------------------------------------------------------------------
DROP POLICY IF EXISTS "Authenticated users can insert bids" ON bids;

-- ---------------------------------------------------------------------------------
-- LISTINGS: clients may only create/edit drafts; status changes go through the server
-- ---------------------------------------------------------------------------------
DROP POLICY IF EXISTS "Sellers can create listings" ON listings;
DROP POLICY IF EXISTS "Sellers can update own listings" ON listings;
DROP POLICY IF EXISTS "Staff can view all listings" ON listings;

CREATE POLICY "Sellers can create draft listings" ON listings FOR INSERT
    WITH CHECK (auth.uid() = seller_id AND status = 'draft');
CREATE POLICY "Sellers can update own draft listings" ON listings FOR UPDATE
    USING (auth.uid() = seller_id AND status = 'draft')
    WITH CHECK (auth.uid() = seller_id AND status = 'draft');
CREATE POLICY "Staff can view all listings" ON listings FOR SELECT
    USING (public.is_staff());

-- ---------------------------------------------------------------------------------
-- INSPECTIONS: results are written only by the server / publish RPC
-- ---------------------------------------------------------------------------------
DROP POLICY IF EXISTS "Sellers can request inspections" ON inspections;
DROP POLICY IF EXISTS "Staff can view all inspections" ON inspections;

CREATE POLICY "Staff can view all inspections" ON inspections FOR SELECT
    USING (public.is_staff());

-- ---------------------------------------------------------------------------------
-- PAYMENTS: created and completed only by the server
-- ---------------------------------------------------------------------------------
DROP POLICY IF EXISTS "Users can create payments" ON payments;
DROP POLICY IF EXISTS "Admins can view all payments" ON payments;

CREATE POLICY "Admins can view all payments" ON payments FOR SELECT
    USING (public.is_admin());

-- ---------------------------------------------------------------------------------
-- CONTACT INQUIRIES: keep public insert, but bound the payload
-- ---------------------------------------------------------------------------------
DROP POLICY IF EXISTS "Anyone can create inquiry" ON contact_inquiries;
CREATE POLICY "Anyone can create inquiry" ON contact_inquiries FOR INSERT
    WITH CHECK (
        read = FALSE
        AND char_length(name) BETWEEN 1 AND 120
        AND char_length(email) BETWEEN 3 AND 254
        AND char_length(subject) BETWEEN 1 AND 200
        AND char_length(message) BETWEEN 1 AND 5000
        AND (phone IS NULL OR char_length(phone) <= 32)
    );
