const { Pool } = require('pg');

// Supabase PostgreSQL connection string
const connectionString = 'postgresql://postgres.tjfjsfdxwhhcdpbpqvvn:[YOUR_DB_PASSWORD]@aws-0-eu-central-1.pooler.supabase.com:6543/postgres';

// Din databaskryptonyckel finns i Supabase Settings > Database
// Eller använd denna direkta metod med miljövariabel

const testUsers = [
  {
    association: 'BRF Norrglimten',
    unit: 'Lgh 101',
    email: 'anna@brf-norrglimten.se',
    password: 'anna1234',
    auth_id: 'ef3e63af-27f0-4d2a-8a9e-bd3338bb660d'
  },
  {
    association: 'BRF Söderglimten',
    unit: 'Lgh 202',
    email: 'björn@brf-söderglimten.se',
    password: 'björn1234',
    auth_id: '102f20f1-e409-4c83-afd3-5a49725efafb'
  },
  {
    association: 'BRF Västerglimten',
    unit: 'Lgh 303',
    email: 'carla@brf-västerglimten.se',
    password: 'carla1234',
    auth_id: '29dc6149-4b0a-4ab2-9c2e-1f53eb0ed47b'
  }
];

// Enklare: använd Supabase Console eller manuell SQL istället
console.log('❌ Detta script behöver databaskryptonyckel.');
console.log('');
console.log('🔧 Alternativ - Använd Supabase SQL Editor direkt:');
console.log('');

const sql = `
-- Skapa BRF Norrglimten
INSERT INTO associations (name, description, address, postal_code, city, created_by)
VALUES ('BRF Norrglimten', 'Test förening', 'Test vägen 1', '12345', 'Teststad', 'system')
RETURNING id;

-- Skapa BRF Söderglimten
INSERT INTO associations (name, description, address, postal_code, city, created_by)
VALUES ('BRF Söderglimten', 'Test förening', 'Test vägen 2', '12346', 'Teststad', 'system')
RETURNING id;

-- Skapa BRF Västerglimten
INSERT INTO associations (name, description, address, postal_code, city, created_by)
VALUES ('BRF Västerglimten', 'Test förening', 'Test vägen 3', '12347', 'Teststad', 'system')
RETURNING id;
`;

console.log('SQL för att skapa föreningarna:');
console.log(sql);
console.log('');
console.log('Gå till Supabase Console > SQL Editor och kör dessa queries.');
