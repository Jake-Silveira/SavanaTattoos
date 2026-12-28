-- 0001_init.sql — final SavanaTattoos schema (verified 2026-12-28)
-- Source: savana-audit/schema.sql (code-authoritative; matches all api/ + admin.js usage)
-- Bucket INSERT uses ON CONFLICT DO NOTHING (idempotent re-apply).
-- ============================================================
-- 1. Create tables
-- ============================================================

CREATE TABLE IF NOT EXISTS admin_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('admin', 'super_admin')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS clients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  client_id TEXT UNIQUE, -- 6-digit code for public lookup
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS client_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_ref_id UUID REFERENCES clients(id) ON DELETE CASCADE,
  client_id TEXT, -- denormalized 6-digit code; written by admin.js profile form (line ~599)
  name TEXT NOT NULL,
  phone TEXT,     -- written by admin.js profile form (line ~600)
  email TEXT,     -- written by admin.js profile form (line ~601)
  notes TEXT,
  profile_image_url TEXT, -- for profile picture upload (Appoint parity, planned)
  last_activity TIMESTAMPTZ, -- backlog #9: updated after booking in api/booking/create.js
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_ref_id UUID REFERENCES clients(id) ON DELETE SET NULL,
  profile_id UUID REFERENCES client_profiles(id) ON DELETE SET NULL,
  client_name TEXT NOT NULL,
  last_name TEXT,
  service TEXT NOT NULL,
  requested_date DATE NOT NULL,
  requested_time TIME,
  confirmed_time TIME,
  duration_minutes INT DEFAULT 60,
  phone TEXT NOT NULL,
  email TEXT,
  body_placement TEXT,
  size TEXT,
  notes TEXT,
  message TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS blocked_slots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  date DATE NOT NULL,
  start_time TIME,
  end_time TIME,
  is_full_day BOOLEAN DEFAULT FALSE,
  note TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  review_text TEXT NOT NULL,
  reviewer_name TEXT NOT NULL,
  rating INT DEFAULT 5,
  display_order INT DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS gallery_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT,
  image_url TEXT,
  display_order INT DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS flash_gallery (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT,
  image_url TEXT,
  price TEXT,
  description TEXT,
  display_order INT DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS site_feedback (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  comment TEXT NOT NULL,
  priority TEXT NOT NULL DEFAULT 'low' CHECK (priority IN ('low', 'medium', 'high', 'complete')),
  deleted BOOLEAN DEFAULT FALSE,
  submitted_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 2. Create indexes
-- ============================================================

CREATE INDEX IF NOT EXISTS idx_leads_requested_date ON leads(requested_date);
CREATE INDEX IF NOT EXISTS idx_leads_status ON leads(status);
CREATE INDEX IF NOT EXISTS idx_leads_client_ref_id ON leads(client_ref_id);
CREATE INDEX IF NOT EXISTS idx_leads_profile_id ON leads(profile_id);
CREATE INDEX IF NOT EXISTS idx_blocked_slots_date ON blocked_slots(date);
CREATE INDEX IF NOT EXISTS idx_reviews_display_order ON reviews(display_order);
CREATE INDEX IF NOT EXISTS idx_gallery_items_display_order ON gallery_items(display_order);
CREATE INDEX IF NOT EXISTS idx_flash_gallery_display_order ON flash_gallery(display_order);
CREATE INDEX IF NOT EXISTS idx_client_profiles_client_id ON client_profiles(client_id);
CREATE INDEX IF NOT EXISTS idx_client_profiles_last_activity ON client_profiles(last_activity);

-- ============================================================
-- 3. Enable Row Level Security
-- ============================================================

ALTER TABLE admin_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE client_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE blocked_slots ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE gallery_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE flash_gallery ENABLE ROW LEVEL SECURITY;
ALTER TABLE site_feedback ENABLE ROW LEVEL SECURITY;

-- ============================================================
-- 4. RLS Policies
-- ============================================================

CREATE POLICY "Public read admin_profiles" ON admin_profiles FOR SELECT TO public USING (true);
CREATE POLICY "Authenticated full access admin_profiles" ON admin_profiles FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Authenticated full access clients" ON clients FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Authenticated full access client_profiles" ON client_profiles FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- ============================================================
-- 4. RLS Policies
-- ============================================================
-- WARNING: The following public policies for 'leads' are ONLY for the current 
-- client-side direct-insert architecture. They MUST be DROPPED upon 
-- migration to server-side API routes (api/booking/create.js).

CREATE POLICY "Public insert leads" ON leads FOR INSERT TO public WITH CHECK (true);
CREATE POLICY "Public select leads" ON leads FOR SELECT TO public USING (true);
CREATE POLICY "Authenticated update leads" ON leads FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Authenticated full access blocked_slots" ON blocked_slots FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Public select reviews" ON reviews FOR SELECT TO public USING (true);
CREATE POLICY "Public insert reviews" ON reviews FOR INSERT TO public WITH CHECK (true);
CREATE POLICY "Authenticated full access reviews" ON reviews FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Public select gallery_items" ON gallery_items FOR SELECT TO public USING (true);
CREATE POLICY "Authenticated full access gallery_items" ON gallery_items FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Public select flash_gallery" ON flash_gallery FOR SELECT TO public USING (true);
CREATE POLICY "Authenticated full access flash_gallery" ON flash_gallery FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Authenticated full access site_feedback" ON site_feedback FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- ============================================================
-- 5. Storage buckets
-- ============================================================

INSERT INTO storage.buckets (id, name, public) VALUES 
  ('portfolio', 'portfolio', true),
  ('flash-images', 'flash-images', true),
  ('client-photos', 'client-photos', false)
ON CONFLICT (id) DO NOTHING;

-- Storage object policies:
-- Uploads happen server-side via service-role API routes (bypass RLS).
-- Browser gets public read on portfolio + flash-images; client-photos is admin-only.
CREATE POLICY "Public read portfolio" ON storage.objects FOR SELECT TO public USING (bucket_id = 'portfolio');
CREATE POLICY "Public read flash-images" ON storage.objects FOR SELECT TO public USING (bucket_id = 'flash-images');
CREATE POLICY "Authenticated read client-photos" ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'client-photos');
-- No anon INSERT/UPDATE/DELETE policies anywhere: anonymous uploads are blocked by default.
