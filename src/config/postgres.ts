import { Pool } from 'pg';

export const pgPool = new Pool({
    connectionString: process.env.POSTGRES_URI,
});

export const initPostgres = async (): Promise<void> => {
    await pgPool.query(`CREATE EXTENSION IF NOT EXISTS "pgcrypto";`);

    await pgPool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      name VARCHAR(100) NOT NULL,
      email VARCHAR(255) UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role VARCHAR(20) NOT NULL DEFAULT 'USER',
      sync_status VARCHAR(20) DEFAULT 'SYNCED',
      created_at TIMESTAMP DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS products (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      name VARCHAR(255) NOT NULL,
      description TEXT DEFAULT '',
      price NUMERIC(10, 2) NOT NULL,
      stock INT NOT NULL DEFAULT 0,
      sync_status VARCHAR(20) DEFAULT 'SYNCED',
      updated_at TIMESTAMP DEFAULT NOW()
    );
  `);

    console.log('PostgreSQL connected and tables ready');
};
