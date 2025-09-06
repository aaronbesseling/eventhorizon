// Test Replit's actual database connection
import pg from 'pg';
const { Pool } = pg;

async function testReplitDatabase() {
  console.log('🎯 TESTING REPLIT PROVIDED DATABASE');
  console.log('📍 DATABASE_URL from Replit:', process.env.DATABASE_URL);
  
  try {
    const pool = new Pool({ 
      connectionString: process.env.DATABASE_URL,
      max: 1,
      connectionTimeoutMillis: 5000,
    });
    
    const client = await pool.connect();
    const result = await client.query('SELECT version(), current_database()');
    console.log(`✅ SUCCESS! Replit database connection works`);
    console.log(`📊 Database: ${result.rows[0].current_database}`);
    console.log(`📊 Version: ${result.rows[0].version.substring(0, 60)}...`);
    
    // Test if we can create a simple table
    try {
      await client.query(`
        CREATE TABLE IF NOT EXISTS test_certificates (
          id SERIAL PRIMARY KEY,
          title TEXT NOT NULL,
          created_at TIMESTAMP DEFAULT NOW()
        )
      `);
      console.log('📋 Certificate table creation test: SUCCESS');
      
      // Test insert
      await client.query('INSERT INTO test_certificates (title) VALUES ($1)', ['Test Certificate']);
      const countResult = await client.query('SELECT COUNT(*) FROM test_certificates');
      console.log(`📊 Test certificates in table: ${countResult.rows[0].count}`);
      
    } catch (err) {
      console.log(`⚠️ Table test failed: ${err.message}`);
    }
    
    client.release();
    await pool.end();
    
    console.log('🏆 REPLIT DATABASE IS WORKING - can be used for certificates');
    return true;
    
  } catch (error) {
    console.log(`❌ Replit database failed: ${error.message}`);
    return false;
  }
}

testReplitDatabase().catch(console.error);