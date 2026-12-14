-- Site-wide branding (logo, favicon, theme). Single row, readable by everyone,
-- writable only through the service role (server actions that check for admin).
CREATE TABLE IF NOT EXISTS site_settings (
    id INT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
    logo_url TEXT,
    favicon_url TEXT,
    theme_id TEXT NOT NULL DEFAULT 'teal',
    accent_color TEXT CHECK (accent_color IS NULL OR accent_color ~ '^#[0-9a-fA-F]{6}$'),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

INSERT INTO site_settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Site settings are public" ON site_settings;
CREATE POLICY "Site settings are public" ON site_settings FOR SELECT USING (true);
-- No INSERT/UPDATE/DELETE policies: only the service role can write.
