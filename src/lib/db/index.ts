import "server-only";
import { attachDatabasePool } from "@vercel/functions";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

/**
 * Jeden pool na instanci funkce. Na Vercelu (Fluid compute) `attachDatabasePool`
 * zajistí, že se nečinná spojení korektně uzavřou před uspáním instance.
 * Používáme pooled URL od Neonu (host s `-pooler`).
 */
const globalForDb = globalThis as unknown as { pgPool?: Pool };

const pool =
  globalForDb.pgPool ??
  new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 5,
    idleTimeoutMillis: 5_000,
  });

if (process.env.NODE_ENV !== "production") globalForDb.pgPool = pool;

attachDatabasePool(pool);

export const db = drizzle(pool, { schema });
export { schema };
