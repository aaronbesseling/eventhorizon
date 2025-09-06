import pg from 'pg';
const { Pool } = pg;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

async function testConnection() {
  try {
    console.log('Testing Neon database connection...');
    const result = await pool.query('SELECT 1');
    console.log('✓ Database connection successful!');
    await pool.end();
    process.exit(0);
  } catch (error) {
    console.error('✗ Database connection failed:', error.message);
    if (error.message.includes('endpoint has been disabled')) {
      console.log('\nNeon endpoint is disabled. Need to switch to workspace database.');
    }
    process.exit(1);
  }
}

testConnection();
