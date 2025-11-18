const { Client } = require('pg');
require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });
const config = require('../config/environment');

(async () => {
  const dbName = process.env.DB_NAME || config.database.name || 'schooling_db';
  const client = new Client({
    host: process.env.DB_HOST || config.database.host,
    port: parseInt(process.env.DB_PORT, 10) || config.database.port || 5432,
    user: process.env.DB_USER || config.database.user || 'postgres',
    password: process.env.DB_PASSWORD || config.database.password || '',
    database: 'postgres'
  });

  try {
    console.log(`Connecting to Postgres at ${client.host}:${client.port} as ${client.user}...`);
    await client.connect();

    // Check if DB exists
    const res = await client.query(`SELECT 1 FROM pg_database WHERE datname = $1`, [dbName]);
    if (res.rowCount > 0) {
      console.log(`Database '${dbName}' already exists.`);
    } else {
      console.log(`Creating database '${dbName}'...`);
      await client.query(`CREATE DATABASE "${dbName}"`);
      console.log(`Database '${dbName}' created successfully.`);
    }
  } catch (err) {
    console.error('Error creating database:', err.message || err);
    console.error('Full error:', err);
    process.exitCode = 1;
  } finally {
    try { await client.end(); } catch (e) {}
  }
})();
