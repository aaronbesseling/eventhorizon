// Test the new Replit PostgreSQL database
import pg from 'pg';
const { Pool } = pg;

async function testNewDatabase() {
  console.log('🎯 TESTING NEW REPLIT POSTGRESQL DATABASE');
  console.log('📍 DATABASE_URL after creation:', process.env.DATABASE_URL);
  
  try {
    const pool = new Pool({ 
      connectionString: process.env.DATABASE_URL,
      max: 1,
      connectionTimeoutMillis: 5000,
    });
    
    const client = await pool.connect();
    const result = await client.query('SELECT version(), current_database()');
    console.log(`✅ SUCCESS! New Replit database works`);
    console.log(`📊 Database: ${result.rows[0].current_database}`);
    console.log(`📊 Version: ${result.rows[0].version.substring(0, 60)}...`);
    
    client.release();
    await pool.end();
    
    console.log('🏆 NEW REPLIT DATABASE IS WORKING - ready for certificates');
    return true;
    
  } catch (error) {
    console.log(`❌ New database test failed: ${error.message}`);
    return false;
  }
}

testNewDatabase().catch(console.error);