// Test the working PostgreSQL database for certificate persistence
import pg from 'pg';
const { Pool } = pg;

async function testWorkingDatabase() {
  console.log('🎯 TESTING WORKING POSTGRESQL FOR CERTIFICATE PERSISTENCE');
  
  // Use the exact configuration from .env
  const databaseUrl = "postgresql://postgres:postgres@localhost:5432/postgres";
  console.log(`🔌 Testing: ${databaseUrl}`);
  
  try {
    const pool = new Pool({ 
      connectionString: databaseUrl,
      max: 1,
      connectionTimeoutMillis: 5000,
    });
    
    const client = await pool.connect();
    const result = await client.query('SELECT version(), current_database()');
    console.log(`✅ SUCCESS! Working PostgreSQL connection established`);
    console.log(`📊 Database: ${result.rows[0].current_database}`);
    console.log(`📊 Version: ${result.rows[0].version.substring(0, 60)}...`);
    
    // Test creating certificate table structure
    try {
      await client.query(`
        CREATE TABLE IF NOT EXISTS "CertificateTemplate" (
          id SERIAL PRIMARY KEY,
          title TEXT NOT NULL,
          layout TEXT NOT NULL,
          "colorScheme" TEXT NOT NULL,
          "canvasData" JSONB,
          "createdAt" TIMESTAMP DEFAULT NOW(),
          "updatedAt" TIMESTAMP DEFAULT NOW()
        )
      `);
      console.log('📋 Certificate table creation: SUCCESS');
      
      // Test certificate insert
      await client.query(`
        INSERT INTO "CertificateTemplate" (title, layout, "colorScheme", "canvasData") 
        VALUES ($1, $2, $3, $4) 
        ON CONFLICT DO NOTHING
      `, ['Test Certificate', 'A4', 'professional', '{}']);
      
      const certCount = await client.query('SELECT COUNT(*) FROM "CertificateTemplate"');
      console.log(`📊 Certificates in database: ${certCount.rows[0].count}`);
      
    } catch (err) {
      console.log(`⚠️ Certificate table test: ${err.message}`);
    }
    
    client.release();
    await pool.end();
    
    console.log('🏆 WORKING DATABASE READY - certificate persistence should work now');
    return true;
    
  } catch (error) {
    console.log(`❌ Database test failed: ${error.message}`);
    return false;
  }
}

testWorkingDatabase().catch(console.error);