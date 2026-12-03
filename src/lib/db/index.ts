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

// Bez téhle kontroly by se `pg` potichu zkusil připojit na localhost:5432
// a build by spadl s nic neříkajícím ECONNREFUSED.
const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error(
    "Chybí DATABASE_URL. Lokálně ji doplň do .env.local, na Vercelu v Settings → Environment Variables " +
      "(zaškrtnuté i prostředí Production) a pak spusť Redeploy.",
  );
}

const pool =
  globalForDb.pgPool ??
  new Pool({
    connectionString,
    max: 5,
    idleTimeoutMillis: 5_000,
  });

if (process.env.NODE_ENV !== "production") globalForDb.pgPool = pool;

attachDatabasePool(pool);

export const db = drizzle(pool, { schema });
export { schema };
