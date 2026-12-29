import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';

const globalForDb = globalThis as unknown as {
  __hanshroomSql?: ReturnType<typeof postgres>;
};

export function isDatabaseConfigured(): boolean {
  const url = process.env.DATABASE_URL;
  return Boolean(url && !url.includes('YOUR_PASSWORD'));
}

export function getDb() {
  const url = process.env.DATABASE_URL;
  if (!url || !isDatabaseConfigured()) {
    throw new Error(
      'DATABASE_URL is not configured. Copy .env.example to .env.local and set your PostgreSQL connection string.'
    );
  }
  const client =
    globalForDb.__hanshroomSql ??
    postgres(url, {
      prepare: false, // Compatible with Supabase PgBouncer transaction pooler
      max: 10,
    });
  if (process.env.NODE_ENV !== 'production') {
    globalForDb.__hanshroomSql = client;
  }
  return drizzle(client, { schema });
}

export type Database = ReturnType<typeof getDb>;
