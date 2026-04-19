-- SQL-script för att skapa 3 testföreningar med användare
-- Kör detta i Supabase SQL Editor (Databasen > SQL Editor)

-- ============================================
-- 1. Skapa BRF Norrglimten
-- ============================================

WITH assoc1 AS (
  INSERT INTO associations (name, address, postal_code, city)
  VALUES ('BRF Norrglimten', 'Norrgatan 1', '11111', 'Stockholm')
  RETURNING id
),
unit1 AS (
  INSERT INTO units (association_id, unit_number, floor)
  SELECT id, 'Lgh 101', 1 FROM assoc1
  RETURNING id, association_id
)
INSERT INTO users (association_id, unit_id, auth_id, email, display_name, role, is_active)
SELECT u.association_id, u.id, 'ef3e63af-27f0-4d2a-8a9e-bd3338bb660d', 'anna.norr@brf.se', 'Anna Test', 'boende', true
FROM unit1 u;

-- ============================================
-- 2. Skapa BRF Söderglimten
-- ============================================

WITH assoc2 AS (
  INSERT INTO associations (name, address, postal_code, city)
  VALUES ('BRF Söderglimten', 'Södergatan 2', '22222', 'Stockholm')
  RETURNING id
),
unit2 AS (
  INSERT INTO units (association_id, unit_number, floor)
  SELECT id, 'Lgh 202', 2 FROM assoc2
  RETURNING id, association_id
)
INSERT INTO users (association_id, unit_id, auth_id, email, display_name, role, is_active)
SELECT u.association_id, u.id, '102f20f1-e409-4c83-afd3-5a49725efafb', 'bjorn.soder@brf.se', 'Björn Test', 'boende', true
FROM unit2 u;

-- ============================================
-- 3. Skapa BRF Västerglimten
-- ============================================

WITH assoc3 AS (
  INSERT INTO associations (name, address, postal_code, city)
  VALUES ('BRF Västerglimten', 'Västergatan 3', '33333', 'Stockholm')
  RETURNING id
),
unit3 AS (
  INSERT INTO units (association_id, unit_number, floor)
  SELECT id, 'Lgh 303', 3 FROM assoc3
  RETURNING id, association_id
)
INSERT INTO users (association_id, unit_id, auth_id, email, display_name, role, is_active)
SELECT u.association_id, u.id, '29dc6149-4b0a-4ab2-9c2e-1f53eb0ed47b', 'carla.vaster@brf.se', 'Carla Test', 'boende', true
FROM unit3 u;

-- ============================================
-- Verifiera att allt skapades
-- ============================================

SELECT
  a.name as förening,
  u.unit_number as enhet,
  us.email as email,
  us.display_name as namn,
  us.role as roll
FROM associations a
JOIN units u ON a.id = u.association_id
JOIN users us ON u.id = us.unit_id
WHERE a.name LIKE 'BRF %limten'
ORDER BY a.name;
