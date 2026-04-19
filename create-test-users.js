const { createClient } = require('@supabase/supabase-js');
const crypto = require('crypto');

const SUPABASE_URL = 'https://tjfjsfdxwhhcdpbpqvvn.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRqZmpzZmR4d2hoY2RwYnBxdnZuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDA4NzMyNjMsImV4cCI6MjA1NjQ0OTI2M30.qGFfBJcOLqBb_FyqX5S2AqLt0N4kcGSfx6PHFqPXbCc';
const SERVICE_ROLE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRqZmpzZmR4d2hoY2RwYnBxdnZuIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc0MDg3MzI2MywiZXhwIjoyMDU2NDQ5MjYzfQ.ORWJbLOqzRo8n2d7q-BLcXdx0_NxqNxTVKL5GVCUFdw';

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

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

async function createTestUsers() {
  try {
    console.log('🔄 Skapar testanvändare...\n');

    for (const user of testUsers) {
      console.log(`📍 ${user.association}`);

      // 1. Skapa förening (association)
      const { data: assocData, error: assocError } = await supabase
        .from('associations')
        .insert({
          name: user.association,
          description: `Test förening för ${user.association}`,
          address: 'Test vägen 1',
          postal_code: '12345',
          city: 'Teststad',
          created_by: 'system'
        })
        .select()
        .single();

      if (assocError) throw new Error(`Fel vid skapande av förening: ${assocError.message}`);
      console.log(`  ✅ Förening skapad (ID: ${assocData.id})`);

      // 2. Skapa enhet (unit)
      const { data: unitData, error: unitError } = await supabase
        .from('units')
        .insert({
          association_id: assocData.id,
          unit_number: user.unit,
          floor: 1,
          created_by: 'system'
        })
        .select()
        .single();

      if (unitError) throw new Error(`Fel vid skapande av enhet: ${unitError.message}`);
      console.log(`  ✅ Enhet skapad (${user.unit})`);

      // 3. Skapa användare i users-tabellen
      const { data: userData, error: userError } = await supabase
        .from('users')
        .insert({
          association_id: assocData.id,
          unit_id: unitData.id,
          auth_id: user.auth_id,
          email: user.email,
          first_name: user.email.split('@')[0],
          last_name: 'Test',
          role: 'resident',
          status: 'active'
        })
        .select()
        .single();

      if (userError) throw new Error(`Fel vid skapande av användare: ${userError.message}`);
      console.log(`  ✅ Användare skapad (${user.email})`);

      // 4. Skapa auth-användare
      const { data: authData, error: authError } = await supabase.auth.admin.createUser({
        email: user.email,
        password: user.password,
        email_confirm: true,
        user_metadata: {
          association_id: assocData.id,
          unit_id: unitData.id
        }
      });

      if (authError) {
        console.log(`  ⚠️  Auth-användare kunde inte skapas: ${authError.message}`);
        console.log(`     Du kan skapa auth-användaren senare manuellt eller via Supabase Console`);
      } else {
        console.log(`  ✅ Auth-användare skapad`);
      }

      console.log(`  📧 E-post: ${user.email}`);
      console.log(`  🔐 Lösenord: ${user.password}`);
      console.log();
    }

    console.log('✨ Testanvändare skapade framgångsrikt!');
  } catch (error) {
    console.error('❌ Fel:', error.message);
    process.exit(1);
  }
}

createTestUsers();
