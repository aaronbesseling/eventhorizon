// Direct database connection test for certificate save issue
import pg from 'pg';
const { Pool } = pg;

async function testDatabase() {
  console.log('🚨 DIRECT DATABASE TEST: Testing certificate save issue');
  console.log('🔍 Original DATABASE_URL:', process.env.DATABASE_URL);
  console.log('🔍 PG vars:', {
    PGHOST: process.env.PGHOST,
    PGUSER: process.env.PGUSER, 
    PGDATABASE: process.env.PGDATABASE,
    PGPORT: process.env.PGPORT
  });

  // Test URLs in order of preference
  const testUrls = [
    // Skip Neon if it contains neon.tech
    process.env.DATABASE_URL?.includes('neon.tech') ? null : process.env.DATABASE_URL,
    // Try our newly created PostgreSQL database first
    "postgresql://postgres@localhost:5432/main",
    "postgresql://postgres@127.0.0.1:5432/main",
    // Try various Replit PostgreSQL patterns
    "postgresql://replit:replit@localhost:5432/main",
    "postgresql://postgres:postgres@postgres:5432/postgres", 
    "postgresql://postgres@localhost:5432/postgres",
    "postgresql://postgres@127.0.0.1:5432/postgres"
  ].filter(Boolean);

  console.log(`🎯 Testing ${testUrls.length} database connection strategies...`);

  for (let i = 0; i < testUrls.length; i++) {
    const testUrl = testUrls[i];
    console.log(`🔌 Test ${i + 1}/${testUrls.length}: ${testUrl.substring(0, 40)}...`);
    
    try {
      const pool = new Pool({ 
        connectionString: testUrl,
        max: 1,
        connectionTimeoutMillis: 5000,
      });
      
      const client = await pool.connect();
      const result = await client.query('SELECT 1 as test, current_database() as db');
      client.release();
      await pool.end();
      
      console.log(`✅ SUCCESS! Database connection ${i + 1} works`);
      console.log(`📊 Connected to database: ${result.rows[0].db}`);
      
      // Test certificate table if it exists
      try {
        const testPool2 = new Pool({ connectionString: testUrl, max: 1 });
        const client2 = await testPool2.connect();
        const certResult = await client2.query('SELECT COUNT(*) FROM "CertificateTemplate"');
        console.log(`📜 Certificate count in database: ${certResult.rows[0].count}`);
        client2.release();
        await testPool2.end();
      } catch (err) {
        console.log(`ℹ️ Certificate table test: ${err.message}`);
      }
      
      console.log(`🎯 WORKING DATABASE URL: ${testUrl}`);
      return testUrl;
      
    } catch (error) {
      console.log(`❌ Connection ${i + 1} failed: ${error.message}`);
    }
  }
  
  console.log('💥 ALL DATABASE CONNECTIONS FAILED');
  console.log('🔧 This explains why certificates disappear - only memory storage works');
  return null;
}

testDatabase().catch(console.error);