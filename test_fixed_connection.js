// Test with environment variable override to bypass Neon
import pg from 'pg';
const { Pool } = pg;

async function testFixedConnection() {
  console.log('🎯 TESTING WITH LOCAL OVERRIDE: Bypassing Neon connection');
  
  // Force local connection bypassing environment variables
  const localUrl = "postgresql://postgres@localhost:5432/main";
  console.log(`🔌 Testing forced local connection: ${localUrl}`);
  
  try {
    const pool = new Pool({ 
      connectionString: localUrl,
      max: 1,
      connectionTimeoutMillis: 5000,
    });
    
    const client = await pool.connect();
    const result = await client.query('SELECT version()');
    console.log(`✅ SUCCESS! Local PostgreSQL is working`);
    console.log(`📊 Version: ${result.rows[0].version.substring(0, 60)}...`);
    client.release();
    await pool.end();
    
    return localUrl;
    
  } catch (error) {
    console.log(`❌ Local connection failed: ${error.message}`);
    return null;
  }
}

testFixedConnection().catch(console.error);