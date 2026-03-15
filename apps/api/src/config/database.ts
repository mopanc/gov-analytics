import pg from 'pg';
import { Kysely, PostgresDialect } from 'kysely';
import { env } from './env.js';
import type { Database } from '../shared/types.js';

function createPool(maxConnections: number) {
  return new pg.Pool({
    connectionString: env.DATABASE_URL,
    max: maxConnections,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 5_000,
  });
}

// Separate pools: API reads don't compete with worker writes
export const apiPool = createPool(env.DATABASE_POOL_MAX_API);
export const workerPool = createPool(env.DATABASE_POOL_MAX_WORKER);

export const db = new Kysely<Database>({
  dialect: new PostgresDialect({ pool: apiPool }),
});

export const workerDb = new Kysely<Database>({
  dialect: new PostgresDialect({ pool: workerPool }),
});
