import { mkdirSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { neon } from '@neondatabase/serverless';
import { SCHEMA_SQL } from './schema';

export type QueryResult<T> = T[];

export interface Db {
  query<T = Record<string, unknown>>(text: string, params?: unknown[]): Promise<QueryResult<T>>;
  exec(text: string): Promise<void>;
  close(): Promise<void>;
  kind: 'neon' | 'pglite';
}

let cached: Promise<Db> | null = null;

function createNeonDb(url: string): Db {
  const sql = neon(url);
  return {
    kind: 'neon',
    async query<T>(text: string, params: unknown[] = []): Promise<T[]> {
      const rows = await sql.query(text, params);
      return rows as T[];
    },
    async exec(text: string) {
      const statements = text
        .split(';')
        .map((statement) => statement.trim())
        .filter(Boolean);
      for (const statement of statements) {
        await sql.query(statement);
      }
    },
    async close() {
      // The Neon HTTP client holds no persistent connection.
    },
  };
}

function createPGliteDb(dataDir: string): Db {
  if (dataDir !== 'memory://') {
    mkdirSync(dataDir, { recursive: true });
  }
  const client = new PGlite(dataDir);
  const ready = client.exec(SCHEMA_SQL);
  return {
    kind: 'pglite',
    async query<T>(text: string, params: unknown[] = []): Promise<T[]> {
      await ready;
      const result = await client.query<T>(text, params);
      return result.rows;
    },
    async exec(text: string) {
      await ready;
      await client.exec(text);
    },
    async close() {
      await client.close();
    },
  };
}

export async function getDb(): Promise<Db> {
  if (cached) return cached;

  cached = (async () => {
    const url = process.env.DATABASE_URL?.trim();
    if (url) return createNeonDb(url);

    if (process.env.VERCEL) {
      throw new Error('DATABASE_URL is required in production. Connect a free Neon Postgres database.');
    }

    return createPGliteDb(process.env.PGLITE_PATH?.trim() || '.data/salonpulse');
  })();

  return cached;
}
