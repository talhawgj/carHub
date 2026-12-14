-- =================================================================================
-- 000: REMOVE THE OLD (PRE-CARMANDI) TABLES so 001 can build the real schema.
--
-- Run this ONCE, BEFORE 001, only on a database whose old tables hold no data you
-- need. It is DESTRUCTIVE: it drops the tables below.
--
-- Safety: the script aborts (and changes nothing) if ANY of these tables contains
-- rows. It never touches auth.users, storage, or site_settings.
-- =================================================================================

DO $$
DECLARE
    t TEXT;
    n BIGINT;
    r RECORD;
    legacy TEXT[] := ARRAY[
        'inspection_checkpoints', 'photos', 'bids', 'auctions', 'inspections', 'inspectors',
        'payments', 'notifications', 'wishlist', 'listings', 'models', 'makes', 'users'
    ];
BEGIN
    -- 1. refuse to run if there is data
    FOREACH t IN ARRAY legacy LOOP
        IF to_regclass(format('public.%I', t)) IS NOT NULL THEN
            EXECUTE format('SELECT count(*) FROM public.%I', t) INTO n;
            IF n > 0 THEN
                RAISE EXCEPTION 'Table public.% has % row(s). Back it up or empty it first; nothing was dropped.', t, n;
            END IF;
        END IF;
    END LOOP;

    -- 2. drop them (children first; CASCADE removes their policies/indexes/FKs)
    FOREACH t IN ARRAY legacy LOOP
        EXECUTE format('DROP TABLE IF EXISTS public.%I CASCADE', t);
    END LOOP;

    -- 3. old enum types with the same names could have different values; 001 recreates them
    FOREACH t IN ARRAY ARRAY['user_role', 'listing_status', 'sale_type', 'auction_status',
                             'inspection_status', 'inspection_result', 'payment_type', 'payment_status'] LOOP
        BEGIN
            EXECUTE format('DROP TYPE IF EXISTS public.%I', t);
        EXCEPTION WHEN dependent_objects_still_exist THEN
            RAISE NOTICE 'Type % is still used by something else; left in place', t;
        END;
    END LOOP;

    -- 4. information only: custom triggers on auth.users from the old project
    --    (an old one that inserts into the dropped public.users would break sign-ups)
    FOR r IN
        SELECT tgname FROM pg_trigger
        WHERE tgrelid = 'auth.users'::regclass AND NOT tgisinternal
    LOOP
        RAISE NOTICE 'Trigger on auth.users: % (001 replaces on_auth_user_created; review any others)', r.tgname;
    END LOOP;
END $$;
