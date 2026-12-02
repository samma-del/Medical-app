
require('dotenv').config();

const { Pool } = require('pg');

if (!process.env.DB_PASSWORD) {
  throw new Error(
    'DB_PASSWORD is missing or empty in .env'
  );
}

const pool = new Pool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 5432),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,

  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
});

pool.on('error', (error) => {
  console.error(
    'PostgreSQL error:',
    error.message
  );
});

module.exports = pool;
