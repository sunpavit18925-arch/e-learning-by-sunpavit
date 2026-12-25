import mysql, { Pool, PoolOptions } from 'mysql2/promise';
import 'dotenv/config';
import { mockDb } from './mockDb';

const databaseUrl = process.env.DATABASE_URL?.trim();
const dbHost = process.env.DB_HOST?.trim();
const useSsl = process.env.DB_SSL === 'true' || process.env.DB_SSL === '1';
const rejectUnauthorized = process.env.DB_SSL_REJECT_UNAUTHORIZED !== 'false';

export const isMockDb =
  process.env.USE_MOCK_DB === 'true' ||
  process.env.USE_MOCK_DB === '1' ||
  (!databaseUrl && !dbHost);

function buildPoolConfig(): PoolOptions {
  if (databaseUrl) {
    const url = new URL(databaseUrl);
    return {
      host: url.hostname,
      port: Number(url.port || 3306),
      user: decodeURIComponent(url.username),
      password: decodeURIComponent(url.password),
      database: decodeURIComponent(url.pathname.replace(/^\//, '')),
      charset: 'utf8mb4',
      connectionLimit: Number(process.env.DB_CONNECTION_LIMIT || 10),
      ssl: useSsl || url.searchParams.get('ssl') === 'true' ? { rejectUnauthorized } : undefined,
    };
  }

  return {
    host: dbHost || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'elearning_db',
    charset: 'utf8mb4',
    connectionLimit: Number(process.env.DB_CONNECTION_LIMIT || 10),
    ssl: useSsl ? { rejectUnauthorized } : undefined,
  };
}

export const db: Pool = isMockDb ? mockDb : mysql.createPool(buildPoolConfig());
