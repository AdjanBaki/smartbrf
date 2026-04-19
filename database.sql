-- ============================================================================
-- BRF Smart – Database Schema (Supabase / PostgreSQL)
-- Aligned with app's Swedish domain types and data model
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================================
-- CORE
-- ============================================================================

CREATE TABLE associations (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name         VARCHAR(255) NOT NULL,
  org_number   VARCHAR(12),
  address      VARCHAR(255),
  postal_code  VARCHAR(5),
  city         VARCHAR(100),
  email        VARCHAR(255),
  phone        VARCHAR(20),
  modules      JSONB NOT NULL DEFAULT '{"laundry": true, "cases": true, "messages": true}'::jsonb,
  created_at   TIMESTAMPTZ DEFAULT NOW(),
  updated_at   TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE units (
  id             UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  association_id UUID NOT NULL REFERENCES associations(id) ON DELETE CASCADE,
  unit_number    VARCHAR(10) NOT NULL,   -- "1302"
  staircase      VARCHAR(10),            -- "A"
  building_id    VARCHAR(100),           -- "byggnad-a"
  floor          INTEGER,
  area_sqm       DECIMAL(8,2),
  street_address VARCHAR(255),
  created_at     TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(association_id, unit_number)
);

-- role matches app's UserRole: 'boende' | 'styrelse' | 'forvaltare' | 'admin'
CREATE TABLE users (
  id                      UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  association_id          UUID NOT NULL REFERENCES associations(id) ON DELETE CASCADE,
  unit_id                 UUID REFERENCES units(id) ON DELETE SET NULL,
  auth_id                 TEXT UNIQUE,        -- Supabase auth.users.id
  email                   VARCHAR(255) NOT NULL,
  phone                   VARCHAR(20),
  display_name            VARCHAR(255),
  role                    VARCHAR(20) NOT NULL DEFAULT 'boende',
  laundry_blocked         BOOLEAN NOT NULL DEFAULT FALSE,
  no_show_count           INTEGER NOT NULL DEFAULT 0,
  laundry_reminder_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  message_alert_enabled   BOOLEAN NOT NULL DEFAULT TRUE,
  is_active               BOOLEAN NOT NULL DEFAULT TRUE,
  created_at              TIMESTAMPTZ DEFAULT NOW(),
  updated_at              TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(association_id, email)
);

-- ============================================================================
-- TICKETS / CASES (Ärenden)
-- category: 'faq' | 'tekniskt_fel' | 'storning' | 'renovering'
-- status:   'skapad' | 'under_behandling' | 'klar'
-- priority: 'normal' | 'hog' | 'akut'
-- recipient:'ai-assistent' | 'styrelse' | 'forvaltare'
-- ============================================================================

CREATE TABLE tickets (
  id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  association_id      UUID NOT NULL REFERENCES associations(id) ON DELETE CASCADE,
  unit_id             UUID NOT NULL REFERENCES units(id) ON DELETE CASCADE,
  created_by_user_id  UUID REFERENCES users(id) ON DELETE SET NULL,
  title               VARCHAR(255) NOT NULL,
  description         TEXT,
  category            VARCHAR(30) NOT NULL,
  status              VARCHAR(30) NOT NULL DEFAULT 'skapad',
  priority            VARCHAR(20) NOT NULL DEFAULT 'normal',
  is_anonymous        BOOLEAN NOT NULL DEFAULT FALSE,
  recipient           VARCHAR(30) NOT NULL DEFAULT 'ai-assistent',
  escalated_to_human  BOOLEAN NOT NULL DEFAULT FALSE,
  ai_response         TEXT,
  attachment_uri      TEXT,
  timeline            JSONB NOT NULL DEFAULT '[]',
  assigned_to_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at          TIMESTAMPTZ DEFAULT NOW(),
  updated_at          TIMESTAMPTZ DEFAULT NOW(),
  closed_at           TIMESTAMPTZ
);

CREATE INDEX idx_tickets_association ON tickets(association_id);
CREATE INDEX idx_tickets_status      ON tickets(association_id, status);
CREATE INDEX idx_tickets_created_by  ON tickets(created_by_user_id);

-- ============================================================================
-- BOOKINGS / LAUNDRY (Tvättstuga)
-- status: 'bokad' | 'avbokad' | 'utebliven'
-- time_block_id: '07-10' | '10-13' | '13-16' | '16-19' | '19-22'
-- ============================================================================

CREATE TABLE booking_rules (
  id                       UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  association_id           UUID NOT NULL UNIQUE REFERENCES associations(id) ON DELETE CASCADE,
  max_bookings_per_week    INTEGER NOT NULL DEFAULT 2,
  max_bookings_per_day     INTEGER NOT NULL DEFAULT 1,
  booking_window_days      INTEGER NOT NULL DEFAULT 7,
  updated_at               TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE bookings (
  id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  association_id    UUID NOT NULL REFERENCES associations(id) ON DELETE CASCADE,
  unit_id           UUID NOT NULL REFERENCES units(id) ON DELETE CASCADE,
  created_by_user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  booked_date       DATE NOT NULL,
  time_block_id     VARCHAR(10) NOT NULL,  -- '07-10', '10-13', etc.
  status            VARCHAR(20) NOT NULL DEFAULT 'bokad',
  notes             TEXT,
  created_at        TIMESTAMPTZ DEFAULT NOW(),
  updated_at        TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(association_id, booked_date, time_block_id)  -- prevents double-booking
);

CREATE INDEX idx_bookings_association ON bookings(association_id);
CREATE INDEX idx_bookings_unit        ON bookings(unit_id, booked_date);
CREATE INDEX idx_bookings_user        ON bookings(created_by_user_id);

-- ============================================================================
-- MESSAGES (Meddelanden)
-- type: 'information' | 'driftstorning' | 'paminnelse' | 'akut'
-- ============================================================================

CREATE TABLE messages (
  id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  association_id    UUID NOT NULL REFERENCES associations(id) ON DELETE CASCADE,
  type              VARCHAR(30) NOT NULL DEFAULT 'information',
  title             VARCHAR(255) NOT NULL,
  content           TEXT NOT NULL,
  sender            VARCHAR(255),
  target_staircase  VARCHAR(10),   -- NULL = all staircases
  created_by_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  published_at      TIMESTAMPTZ DEFAULT NOW(),
  expires_at        TIMESTAMPTZ,
  is_pinned         BOOLEAN NOT NULL DEFAULT FALSE,
  created_at        TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_messages_association ON messages(association_id, published_at DESC);

-- Tracks which users have read which messages
CREATE TABLE message_reads (
  message_id UUID NOT NULL REFERENCES messages(id) ON DELETE CASCADE,
  user_id    UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  read_at    TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (message_id, user_id)
);

CREATE INDEX idx_message_reads_user ON message_reads(user_id);

-- ============================================================================
-- INFO PAGES (static content per association)
-- ============================================================================

CREATE TABLE info_pages (
  id             UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  association_id UUID NOT NULL REFERENCES associations(id) ON DELETE CASCADE,
  title          VARCHAR(255) NOT NULL,
  content        TEXT NOT NULL,
  sort_order     INTEGER DEFAULT 0,
  created_at     TIMESTAMPTZ DEFAULT NOW(),
  updated_at     TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- NEWS POSTS (Nyhetsflöde / Community Feed)
-- Only styrelse/forvaltare/admin can create; all in association can read
-- ============================================================================

CREATE TABLE news_posts (
  id                 UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  association_id     UUID NOT NULL REFERENCES associations(id) ON DELETE CASCADE,
  created_by_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  author_name        VARCHAR(255) NOT NULL,
  content            TEXT NOT NULL,
  image_url          TEXT,
  published_at       TIMESTAMPTZ DEFAULT NOW(),
  created_at         TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_news_posts_association ON news_posts(association_id, published_at DESC);

-- ============================================================================
-- SEED DATA – BRF Solglimten (matches existing mock data)
-- Run this after the schema to get a working demo tenant
-- ============================================================================

DO $$
DECLARE
  assoc_id  UUID := uuid_generate_v4();
  unit_a1   UUID := uuid_generate_v4();
  unit_a2   UUID := uuid_generate_v4();
  unit_a3   UUID := uuid_generate_v4();
BEGIN

  -- Association
  INSERT INTO associations (id, name, org_number, address, postal_code, city, email)
  VALUES (assoc_id, 'BRF Solglimten', '556123-4567', 'Solglimtsvägen 12', '11234', 'Stockholm', 'styrelsen@brfsolglimten.se');

  -- Units
  INSERT INTO units (id, association_id, unit_number, staircase, building_id, floor, street_address)
  VALUES
    (unit_a1, assoc_id, '1201', 'A', 'byggnad-a', 2, 'Solglimtsvägen 12'),
    (unit_a2, assoc_id, '1302', 'A', 'byggnad-a', 3, 'Solglimtsvägen 12'),
    (unit_a3, assoc_id, '1101', 'A', 'byggnad-a', 1, 'Solglimtsvägen 12');

  -- Booking rules
  INSERT INTO booking_rules (association_id, max_bookings_per_week, max_bookings_per_day, booking_window_days)
  VALUES (assoc_id, 2, 1, 7);

  -- Info pages
  INSERT INTO info_pages (association_id, title, content, sort_order)
  VALUES
    (assoc_id, 'Kontaktuppgifter',
     'Styrelse: styrelsen@brfsolglimten.se' || chr(10) ||
     'Förvaltare: Nordisk Förvaltning, 08-500 900 00' || chr(10) ||
     'Jour (akuta fel kväll/helg): 08-500 900 10', 1),
    (assoc_id, 'Ordningsregler',
     'Tystnadstid kl 22:00-07:00.' || chr(10) ||
     'Inga föremål i trapphus.' || chr(10) ||
     'Grillning endast på innergården.' || chr(10) ||
     'Respektera tvättstugebokningar.', 2),
    (assoc_id, 'Viktiga öppettider',
     'Tvättstuga: 07:00-22:00' || chr(10) ||
     'Miljöstuga: 06:00-22:00' || chr(10) ||
     'Styrelseexpedition: Måndagar 18:00-19:00 (udda veckor)', 3);

  -- Messages (matching mock data)
  INSERT INTO messages (association_id, type, title, content, sender, target_staircase, published_at)
  VALUES
    (assoc_id, 'akut',
     'Akut: Tillfällig vattenavstängning i trapphus A',
     'Vattnet stängs av idag mellan 13:30 och 15:30 på grund av akut ventilbyte. Tappa upp vatten i god tid. Vid frågor: journummer 08-500 900 10.',
     'Nordisk Förvaltning', 'A', NOW() - INTERVAL '5 hours'),
    (assoc_id, 'paminnelse',
     'Påminnelse: Årsstämma 18 april kl 19:00',
     'Årsstämman hålls i föreningslokalen. Motioner skickas senast 10 april till styrelsen@brfsolglimten.se.',
     'Styrelsen BRF Solglimten', 'A', NOW() - INTERVAL '28 hours'),
    (assoc_id, 'driftstorning',
     'Hissservice genomförd 1 april',
     'Hissen i trapphus A är nu i drift igen efter service. Rapportera fortsatt fel via Ärenden i appen.',
     'Fastighetsdrift AB', 'A', NOW() - INTERVAL '42 hours'),
    (assoc_id, 'information',
     'Nya rutiner i miljöstugan',
     'Från och med denna vecka sorteras elavfall separat i markerad behållare. Se ordningsregler i appen för detaljer.',
     'Miljögruppen', 'A', NOW() - INTERVAL '72 hours');

END $$;

-- ============================================================================
-- ROW LEVEL SECURITY
-- ============================================================================

ALTER TABLE associations  ENABLE ROW LEVEL SECURITY;
ALTER TABLE units          ENABLE ROW LEVEL SECURITY;
ALTER TABLE users          ENABLE ROW LEVEL SECURITY;
ALTER TABLE tickets        ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings       ENABLE ROW LEVEL SECURITY;
ALTER TABLE booking_rules  ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages       ENABLE ROW LEVEL SECURITY;
ALTER TABLE message_reads  ENABLE ROW LEVEL SECURITY;
ALTER TABLE info_pages     ENABLE ROW LEVEL SECURITY;
ALTER TABLE news_posts     ENABLE ROW LEVEL SECURITY;

-- Helper: get the association_id for the logged-in user
CREATE OR REPLACE FUNCTION current_association_id()
RETURNS UUID LANGUAGE sql STABLE SECURITY DEFINER AS $$
  SELECT association_id FROM users WHERE auth_id = auth.uid()::text LIMIT 1;
$$;

-- Helper: get the users.id for the logged-in user
CREATE OR REPLACE FUNCTION current_user_id()
RETURNS UUID LANGUAGE sql STABLE SECURITY DEFINER AS $$
  SELECT id FROM users WHERE auth_id = auth.uid()::text LIMIT 1;
$$;

-- Helper: get the role for the logged-in user
CREATE OR REPLACE FUNCTION current_user_role()
RETURNS TEXT LANGUAGE sql STABLE SECURITY DEFINER AS $$
  SELECT role FROM users WHERE auth_id = auth.uid()::text LIMIT 1;
$$;

-- associations: read own
CREATE POLICY "read own association"
  ON associations FOR SELECT
  USING (id = current_association_id());

-- units: read own association
CREATE POLICY "read units in association"
  ON units FOR SELECT
  USING (association_id = current_association_id());

-- users: read own association
CREATE POLICY "read users in association"
  ON users FOR SELECT
  USING (association_id = current_association_id());

-- users: update own profile
CREATE POLICY "update own profile"
  ON users FOR UPDATE
  USING (auth_id = auth.uid()::text);

-- tickets: boende sees own unit's tickets; board/manager/admin sees all
CREATE POLICY "read tickets"
  ON tickets FOR SELECT
  USING (
    association_id = current_association_id()
    AND (
      current_user_role() IN ('styrelse', 'forvaltare', 'admin')
      OR unit_id = (SELECT unit_id FROM users WHERE auth_id = auth.uid()::text LIMIT 1)
    )
  );

CREATE POLICY "create ticket"
  ON tickets FOR INSERT
  WITH CHECK (
    association_id = current_association_id()
    AND unit_id = (SELECT unit_id FROM users WHERE auth_id = auth.uid()::text LIMIT 1)
  );

CREATE POLICY "update ticket"
  ON tickets FOR UPDATE
  USING (
    association_id = current_association_id()
    AND current_user_role() IN ('styrelse', 'forvaltare', 'admin')
  );

-- bookings: boende sees own; board/manager sees all
CREATE POLICY "read bookings"
  ON bookings FOR SELECT
  USING (
    association_id = current_association_id()
    AND (
      current_user_role() IN ('styrelse', 'forvaltare', 'admin')
      OR created_by_user_id = current_user_id()
    )
  );

CREATE POLICY "create booking"
  ON bookings FOR INSERT
  WITH CHECK (
    association_id = current_association_id()
    AND created_by_user_id = current_user_id()
  );

CREATE POLICY "cancel booking"
  ON bookings FOR UPDATE
  USING (
    association_id = current_association_id()
    AND (
      created_by_user_id = current_user_id()
      OR current_user_role() IN ('styrelse', 'forvaltare', 'admin')
    )
  );

-- booking_rules: all can read
CREATE POLICY "read booking rules"
  ON booking_rules FOR SELECT
  USING (association_id = current_association_id());

-- messages: all can read
CREATE POLICY "read messages"
  ON messages FOR SELECT
  USING (association_id = current_association_id());

CREATE POLICY "create message"
  ON messages FOR INSERT
  WITH CHECK (
    association_id = current_association_id()
    AND current_user_role() IN ('styrelse', 'forvaltare', 'admin')
  );

-- message_reads: own reads only
CREATE POLICY "read own message reads"
  ON message_reads FOR SELECT
  USING (user_id = current_user_id());

CREATE POLICY "insert own message read"
  ON message_reads FOR INSERT
  WITH CHECK (user_id = current_user_id());

-- info_pages: all can read
CREATE POLICY "read info pages"
  ON info_pages FOR SELECT
  USING (association_id = current_association_id());

-- news_posts: all in association can read
CREATE POLICY "read news posts"
  ON news_posts FOR SELECT
  USING (association_id = current_association_id());

-- news_posts: only board/manager/admin can create
CREATE POLICY "create news post"
  ON news_posts FOR INSERT
  WITH CHECK (
    association_id = current_association_id()
    AND current_user_role() IN ('styrelse', 'forvaltare', 'admin')
  );

-- news_posts: only board/manager/admin can update
CREATE POLICY "update news post"
  ON news_posts FOR UPDATE
  USING (
    association_id = current_association_id()
    AND current_user_role() IN ('styrelse', 'forvaltare', 'admin')
  );

-- news_posts: only board/manager/admin can delete
CREATE POLICY "delete news post"
  ON news_posts FOR DELETE
  USING (
    association_id = current_association_id()
    AND current_user_role() IN ('styrelse', 'forvaltare', 'admin')
  );
