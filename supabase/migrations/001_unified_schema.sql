-- =================================================================================
-- CarHub / CarMandi Unified Production Schema (Phase 1)
-- =================================================================================

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. ENUMS
DO $$ BEGIN
    CREATE TYPE user_role AS ENUM ('buyer', 'seller', 'dealer', 'inspector', 'admin');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE listing_status AS ENUM ('draft', 'pending_inspection', 'active', 'sold', 'unsold', 'relisted');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE sale_type AS ENUM ('auction', 'direct');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE auction_status AS ENUM ('scheduled', 'active', 'closing', 'closed');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE inspection_status AS ENUM ('pending', 'scheduled', 'in_progress', 'completed', 'cancelled');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE inspection_result AS ENUM ('pass', 'fail', 'na');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE payment_type AS ENUM ('inspection_fee', 'success_fee', 'deposit');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE payment_status AS ENUM ('pending', 'completed', 'failed');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- 3. PROFILES / USERS (Linked to auth.users)
CREATE TABLE IF NOT EXISTS profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT UNIQUE,
    phone TEXT,
    name TEXT NOT NULL DEFAULT 'User',
    city TEXT DEFAULT 'Lahore',
    avatar_url TEXT,
    role user_role DEFAULT 'buyer',
    is_verified BOOLEAN DEFAULT FALSE,
    cnic_hash TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    INSERT INTO public.profiles (id, email, phone, name, role)
    VALUES (
        NEW.id,
        NEW.email,
        NEW.phone,
        COALESCE(NEW.raw_user_meta_data->>'full_name', 'User'),
        CASE
            WHEN NEW.raw_user_meta_data->>'role' IN ('seller', 'dealer') THEN
                (NEW.raw_user_meta_data->>'role')::user_role
            ELSE 'buyer'::user_role
        END
    )
    ON CONFLICT (id) DO NOTHING;
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- Backwards compatibility view if legacy code queries users.
-- Skipped when public.users already exists as a real table (older schema): Postgres
-- cannot replace a table with a view, and the app only uses public.profiles.
DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
        WHERE n.nspname = 'public' AND c.relname = 'users' AND c.relkind IN ('r', 'p')
    ) THEN
        RAISE NOTICE 'public.users is a table; skipping compatibility view';
    ELSE
        CREATE OR REPLACE VIEW public.users AS SELECT * FROM public.profiles;
    END IF;
END $$;

-- 4. MAKES & MODELS
CREATE TABLE IF NOT EXISTS makes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL UNIQUE,
    slug TEXT NOT NULL UNIQUE,
    logo_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS models (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    make_id UUID NOT NULL REFERENCES makes(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    slug TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(make_id, slug)
);

-- 5. UNIFIED LISTINGS TABLE (Handles both Live Auction & Direct Classifieds)
CREATE TABLE IF NOT EXISTS listings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    seller_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    make_id UUID REFERENCES makes(id) ON DELETE SET NULL,
    model_id UUID REFERENCES models(id) ON DELETE SET NULL,
    title TEXT,
    year INT NOT NULL,
    variant TEXT,
    city TEXT NOT NULL,
    mileage INT DEFAULT 0,
    condition TEXT DEFAULT 'used', -- 'new', 'used', 'refurbished'
    fuel_type TEXT DEFAULT 'gasoline', -- 'gasoline', 'diesel', 'hybrid', 'electric'
    transmission TEXT DEFAULT 'automatic', -- 'manual', 'automatic'
    color TEXT,
    category TEXT DEFAULT 'sedan', -- 'sedan', 'suv', 'hatchback', 'crossover', etc.
    description TEXT,
    sale_type sale_type DEFAULT 'auction',
    demand_price NUMERIC(15, 2) NOT NULL DEFAULT 0,
    reserve_price NUMERIC(15, 2) DEFAULT 0, -- hidden from public buyers via RLS / projection
    status listing_status DEFAULT 'draft',
    slug TEXT UNIQUE NOT NULL,
    images TEXT[] DEFAULT ARRAY[]::TEXT[],
    primary_image_index INT DEFAULT 0,
    tags TEXT[] DEFAULT ARRAY[]::TEXT[],
    specs JSONB DEFAULT '{}'::JSONB,
    is_available BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 6. AUCTIONS
CREATE TABLE IF NOT EXISTS auctions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    listing_id UUID NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
    starts_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    ends_at TIMESTAMP WITH TIME ZONE NOT NULL,
    status auction_status DEFAULT 'scheduled',
    current_highest_bid NUMERIC(15, 2) DEFAULT 0,
    min_increment NUMERIC(15, 2) DEFAULT 25000,
    bid_count INT DEFAULT 0,
    winner_bid_id UUID,
    reserve_met BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 7. BIDS (Append-Only Log)
CREATE TABLE IF NOT EXISTS bids (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    auction_id UUID NOT NULL REFERENCES auctions(id) ON DELETE CASCADE,
    bidder_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    amount NUMERIC(15, 2) NOT NULL,
    placed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    is_winner BOOLEAN DEFAULT FALSE,
    ip_hash TEXT,
    device_fingerprint TEXT
);

-- Add foreign key constraint for winner_bid_id if not present
DO $$ BEGIN
    ALTER TABLE auctions
    ADD CONSTRAINT fk_winner_bid
    FOREIGN KEY (winner_bid_id) REFERENCES bids(id) ON DELETE SET NULL;
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- 8. INSPECTIONS & CHECKPOINTS (Autofy 200-Point Inspection)
CREATE TABLE IF NOT EXISTS inspections (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    listing_id UUID NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
    inspector_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    booked_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    scheduled_at TIMESTAMP WITH TIME ZONE,
    completed_at TIMESTAMP WITH TIME ZONE,
    status inspection_status DEFAULT 'pending',
    total_checkpoints INT DEFAULT 200,
    overall_score NUMERIC(5, 2), -- out of 100 or 10
    report_url TEXT,
    photo_urls TEXT[] DEFAULT ARRAY[]::TEXT[],
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS inspection_checkpoints (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    inspection_id UUID NOT NULL REFERENCES inspections(id) ON DELETE CASCADE,
    category TEXT NOT NULL, -- 'Engine & Transmission', 'Exterior & Body', 'Interior', 'Suspension & Brakes', 'Electrical'
    name TEXT NOT NULL,
    result inspection_result DEFAULT 'na',
    notes TEXT,
    photo_url TEXT
);

-- 9. PAYMENTS
CREATE TABLE IF NOT EXISTS payments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    listing_id UUID REFERENCES listings(id) ON DELETE SET NULL,
    type payment_type NOT NULL DEFAULT 'inspection_fee',
    amount NUMERIC(15, 2) NOT NULL,
    status payment_status DEFAULT 'pending',
    gateway TEXT DEFAULT 'mock_checkout',
    gateway_ref TEXT,
    paid_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 10. NOTIFICATIONS
CREATE TABLE IF NOT EXISTS notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    body TEXT NOT NULL,
    type TEXT DEFAULT 'system',
    channel TEXT DEFAULT 'in_app',
    is_read BOOLEAN DEFAULT FALSE,
    sent_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 11. WISHLIST
CREATE TABLE IF NOT EXISTS wishlist (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    listing_id UUID NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
    added_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, listing_id)
);

-- 12. CONTACT INQUIRIES
CREATE TABLE IF NOT EXISTS contact_inquiries (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT,
    subject TEXT NOT NULL,
    message TEXT NOT NULL,
    listing_id UUID REFERENCES listings(id) ON DELETE SET NULL,
    read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =================================================================================
-- INDEXES FOR PERFORMANCE & SEARCH
-- =================================================================================
CREATE INDEX IF NOT EXISTS idx_listings_status ON listings(status);
CREATE INDEX IF NOT EXISTS idx_listings_seller_id ON listings(seller_id);
CREATE INDEX IF NOT EXISTS idx_listings_make ON listings(make_id);
CREATE INDEX IF NOT EXISTS idx_listings_sale_type ON listings(sale_type);
CREATE INDEX IF NOT EXISTS idx_listings_city ON listings(city);
CREATE INDEX IF NOT EXISTS idx_auctions_status ON auctions(status);
CREATE INDEX IF NOT EXISTS idx_auctions_ends_at ON auctions(ends_at);
CREATE INDEX IF NOT EXISTS idx_auctions_listing_id ON auctions(listing_id);
CREATE INDEX IF NOT EXISTS idx_bids_auction_id ON bids(auction_id);
CREATE INDEX IF NOT EXISTS idx_bids_bidder_id ON bids(bidder_id);
CREATE INDEX IF NOT EXISTS idx_inspections_listing_id ON inspections(listing_id);
CREATE INDEX IF NOT EXISTS idx_inspections_status ON inspections(status);
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id, is_read);
CREATE INDEX IF NOT EXISTS idx_wishlist_user_id ON wishlist(user_id);

-- =================================================================================
-- ATOMIC STORED PROCEDURES (RPCS)
-- =================================================================================

-- 1. ATOMIC BIDDING WITH ROW-LEVEL LOCKING & ANTI-SNIPING
CREATE OR REPLACE FUNCTION place_bid_atomic(
    p_auction_id UUID,
    p_amount NUMERIC
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_auction RECORD;
    v_listing RECORD;
    v_min_allowed NUMERIC;
    v_new_bid_id UUID;
    v_prev_highest_bidder UUID;
    v_soft_close_threshold INTERVAL := INTERVAL '2 minutes';
    v_soft_close_extension INTERVAL := INTERVAL '2 minutes';
    v_new_ends_at TIMESTAMP WITH TIME ZONE;
    v_reserve_met BOOLEAN;
    v_bidder_id UUID := auth.uid();
BEGIN
    IF v_bidder_id IS NULL THEN
        RETURN jsonb_build_object('success', false, 'message', 'Authentication is required');
    END IF;

    -- 1. Lock the auction row exclusively to prevent concurrent race conditions
    SELECT * INTO v_auction
    FROM auctions
    WHERE id = p_auction_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RETURN jsonb_build_object('success', false, 'message', 'Auction not found');
    END IF;

    -- 2. Validate auction status
    IF v_auction.status != 'active' THEN
        RETURN jsonb_build_object('success', false, 'message', 'This auction is not active');
    END IF;

    IF v_auction.ends_at <= NOW() THEN
        RETURN jsonb_build_object('success', false, 'message', 'This auction has already ended');
    END IF;

    -- 3. Check seller cannot bid on own listing
    SELECT * INTO v_listing
    FROM listings
    WHERE id = v_auction.listing_id;

    IF v_listing.seller_id = v_bidder_id THEN
        RETURN jsonb_build_object('success', false, 'message', 'Sellers cannot bid on their own listings');
    END IF;

    -- 4. Calculate minimum allowed bid
    IF v_auction.current_highest_bid = 0 THEN
        v_min_allowed := COALESCE(v_listing.demand_price * 0.5, v_auction.min_increment);
    ELSE
        v_min_allowed := v_auction.current_highest_bid + COALESCE(v_auction.min_increment, 25000);
    END IF;

    IF p_amount < v_min_allowed THEN
        RETURN jsonb_build_object(
            'success', false, 
            'message', 'Bid must be at least PKR ' || to_char(v_min_allowed, 'FM999,999,999')
        );
    END IF;

    -- 5. Identify previous highest bidder for outbid notification
    SELECT bidder_id INTO v_prev_highest_bidder
    FROM bids
    WHERE auction_id = p_auction_id
    ORDER BY amount DESC, placed_at ASC
    LIMIT 1;

    -- 6. Insert new bid
    INSERT INTO bids (auction_id, bidder_id, amount, placed_at)
    VALUES (p_auction_id, v_bidder_id, p_amount, NOW())
    RETURNING id INTO v_new_bid_id;

    -- 7. Check if reserve is met
    v_reserve_met := (p_amount >= COALESCE(v_listing.reserve_price, 0));

    -- 8. Anti-sniping soft close extension
    v_new_ends_at := v_auction.ends_at;
    IF (v_auction.ends_at - NOW()) < v_soft_close_threshold THEN
        v_new_ends_at := NOW() + v_soft_close_extension;
    END IF;

    -- 9. Update auction record
    UPDATE auctions
    SET 
        current_highest_bid = p_amount,
        bid_count = v_auction.bid_count + 1,
        reserve_met = (v_auction.reserve_met OR v_reserve_met),
        ends_at = v_new_ends_at
    WHERE id = p_auction_id;

    -- 10. Notify previous bidder if outbid
    IF v_prev_highest_bidder IS NOT NULL AND v_prev_highest_bidder != v_bidder_id THEN
        INSERT INTO notifications (user_id, title, body, type)
        VALUES (
            v_prev_highest_bidder,
            'You have been outbid!',
            'Another bidder placed PKR ' || to_char(p_amount, 'FM999,999,999') || ' on ' || COALESCE(v_listing.year || ' ' || v_listing.variant, 'the vehicle') || '. Bid again to reclaim the top spot!',
            'auction_outbid'
        );
    END IF;

    RETURN jsonb_build_object(
        'success', true,
        'bid_id', v_new_bid_id,
        'amount', p_amount,
        'bid_count', v_auction.bid_count + 1,
        'reserve_met', (v_auction.reserve_met OR v_reserve_met),
        'ends_at', v_new_ends_at
    );
END;
$$;

REVOKE EXECUTE ON FUNCTION place_bid_atomic(UUID, NUMERIC) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION place_bid_atomic(UUID, NUMERIC) TO authenticated;

-- 2. PUBLISH INSPECTION AND AUCTION (Admin Atomic Flow)
CREATE OR REPLACE FUNCTION publish_inspection_and_auction(
    p_inspection_id UUID,
    p_listing_id UUID,
    p_score NUMERIC,
    p_duration_days INT,
    p_photo_urls TEXT[]
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_starts_at TIMESTAMP WITH TIME ZONE := NOW();
    v_ends_at TIMESTAMP WITH TIME ZONE := NOW() + (p_duration_days || ' days')::INTERVAL;
    v_auction_id UUID;
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM profiles
        WHERE id = auth.uid() AND role IN ('admin', 'inspector')
    ) THEN
        RAISE EXCEPTION 'Insufficient permissions';
    END IF;
    -- 1. Complete inspection
    UPDATE inspections
    SET 
        status = 'completed',
        completed_at = NOW(),
        overall_score = p_score,
        photo_urls = p_photo_urls
    WHERE id = p_inspection_id;

    -- 2. Update listing status to active
    UPDATE listings
    SET 
        status = 'active',
        images = CASE WHEN array_length(p_photo_urls, 1) > 0 THEN p_photo_urls ELSE images END
    WHERE id = p_listing_id;

    -- 3. Create or activate auction
    INSERT INTO auctions (
        listing_id,
        starts_at,
        ends_at,
        status,
        current_highest_bid,
        bid_count
    ) VALUES (
        p_listing_id,
        v_starts_at,
        v_ends_at,
        'active',
        0,
        0
    )
    RETURNING id INTO v_auction_id;

    RETURN jsonb_build_object(
        'success', true,
        'auction_id', v_auction_id,
        'starts_at', v_starts_at,
        'ends_at', v_ends_at
    );
END;
$$;

REVOKE EXECUTE ON FUNCTION publish_inspection_and_auction(UUID, UUID, NUMERIC, INT, TEXT[]) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION publish_inspection_and_auction(UUID, UUID, NUMERIC, INT, TEXT[]) TO authenticated;

-- 3. CLOSE EXPIRED AUCTIONS (Cron or Edge Function Worker)
CREATE OR REPLACE FUNCTION close_expired_auctions()
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_closed_count INT := 0;
    v_auction RECORD;
    v_winner RECORD;
    v_listing RECORD;
BEGIN
    FOR v_auction IN 
        SELECT a.* 
        FROM auctions a
        WHERE a.status = 'active' AND a.ends_at <= NOW()
    LOOP
        -- Find winning bid
        SELECT * INTO v_winner
        FROM bids
        WHERE auction_id = v_auction.id
        ORDER BY amount DESC, placed_at ASC
        LIMIT 1;

        SELECT * INTO v_listing
        FROM listings
        WHERE id = v_auction.listing_id;

        IF v_winner.id IS NOT NULL THEN
            -- Mark winning bid
            UPDATE bids SET is_winner = TRUE WHERE id = v_winner.id;

            -- Update auction
            UPDATE auctions
            SET 
                status = 'closed',
                winner_bid_id = v_winner.id
            WHERE id = v_auction.id;

            -- Update listing
            IF v_auction.reserve_met OR (v_listing.reserve_price IS NULL OR v_winner.amount >= v_listing.reserve_price) THEN
                UPDATE listings SET status = 'sold', is_available = FALSE WHERE id = v_auction.listing_id;
                
                -- Notify winner
                INSERT INTO notifications (user_id, title, body, type)
                VALUES (
                    v_winner.bidder_id,
                    'Congratulations! You won the auction',
                    'Your bid of PKR ' || to_char(v_winner.amount, 'FM999,999,999') || ' won the auction for ' || COALESCE(v_listing.year || ' ' || v_listing.variant, 'the vehicle') || '!',
                    'auction_won'
                );

                -- Notify seller
                INSERT INTO notifications (user_id, title, body, type)
                VALUES (
                    v_listing.seller_id,
                    'Your vehicle auction has concluded successfully',
                    'The auction for your listing closed with a winning bid of PKR ' || to_char(v_winner.amount, 'FM999,999,999') || '.',
                    'auction_sold'
                );
            ELSE
                UPDATE listings SET status = 'unsold' WHERE id = v_auction.listing_id;

                -- Notify seller reserve not met
                INSERT INTO notifications (user_id, title, body, type)
                VALUES (
                    v_listing.seller_id,
                    'Auction closed - Reserve price not met',
                    'The highest bid of PKR ' || to_char(v_winner.amount, 'FM999,999,999') || ' was below your reserve price. You may accept the offer or relist.',
                    'auction_reserve_unmet'
                );
            END IF;
        ELSE
            -- No bids placed
            UPDATE auctions SET status = 'closed' WHERE id = v_auction.id;
            UPDATE listings SET status = 'unsold' WHERE id = v_auction.listing_id;
        END IF;

        v_closed_count := v_closed_count + 1;
    END LOOP;

    RETURN jsonb_build_object('success', true, 'closed_count', v_closed_count);
END;
$$;

REVOKE EXECUTE ON FUNCTION close_expired_auctions() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION close_expired_auctions() TO service_role;

-- =================================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- =================================================================================
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE auctions ENABLE ROW LEVEL SECURITY;
ALTER TABLE bids ENABLE ROW LEVEL SECURITY;
ALTER TABLE inspections ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE wishlist ENABLE ROW LEVEL SECURITY;
ALTER TABLE contact_inquiries ENABLE ROW LEVEL SECURITY;

-- PROFILES
CREATE POLICY "Public profiles are viewable by everyone" ON profiles FOR SELECT USING (true);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);

-- LISTINGS
CREATE POLICY "Active listings are viewable by everyone" ON listings FOR SELECT 
    USING (status = 'active' OR auth.uid() = seller_id);
CREATE POLICY "Sellers can create listings" ON listings FOR INSERT 
    WITH CHECK (auth.uid() = seller_id);
CREATE POLICY "Sellers can update own listings" ON listings FOR UPDATE 
    USING (auth.uid() = seller_id);
CREATE POLICY "Sellers can delete draft listings" ON listings FOR DELETE 
    USING (auth.uid() = seller_id AND status = 'draft');

-- AUCTIONS
CREATE POLICY "Auctions are viewable by everyone" ON auctions FOR SELECT USING (true);

-- BIDS
CREATE POLICY "Bids are viewable by everyone" ON bids FOR SELECT USING (true);
CREATE POLICY "Authenticated users can insert bids" ON bids FOR INSERT 
    WITH CHECK (auth.uid() = bidder_id);

-- INSPECTIONS
CREATE POLICY "Completed inspections are viewable by everyone" ON inspections FOR SELECT 
    USING (status = 'completed' OR auth.uid() IN (SELECT seller_id FROM listings WHERE id = listing_id));
CREATE POLICY "Sellers can request inspections" ON inspections FOR INSERT 
    WITH CHECK (auth.uid() IN (SELECT seller_id FROM listings WHERE id = listing_id));

-- PAYMENTS
CREATE POLICY "Users can view own payments" ON payments FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create payments" ON payments FOR INSERT WITH CHECK (auth.uid() = user_id);

-- NOTIFICATIONS
CREATE POLICY "Users can view own notifications" ON notifications FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update own notifications" ON notifications FOR UPDATE USING (auth.uid() = user_id);

-- WISHLIST
CREATE POLICY "Users can manage own wishlist" ON wishlist FOR ALL USING (auth.uid() = user_id);

-- CONTACT INQUIRIES
CREATE POLICY "Anyone can create inquiry" ON contact_inquiries FOR INSERT WITH CHECK (true);
CREATE POLICY "Admins can view inquiries" ON contact_inquiries FOR SELECT USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);
