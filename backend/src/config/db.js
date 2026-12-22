const path = require('path');
const dotenv = require('dotenv');
const { Pool } = require('pg');

const envFile = process.env.NODE_ENV === 'test' ? '.env.test' : '.env';
dotenv.config({
  path: path.resolve(__dirname, '..', '..', envFile),
  override: false,
});

const poolConfig = process.env.DATABASE_URL
  ? { connectionString: process.env.DATABASE_URL }
  : {
      host: process.env.DB_HOST || 'localhost',
      port: Number(process.env.DB_PORT) || 5432,
      user: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD || 'postgres',
      database: process.env.DB_NAME || 'tasks_db',
    };

const pool = new Pool(poolConfig);

const query = (text, params) => pool.query(text, params);

module.exports = {
  pool,
  query,
};
