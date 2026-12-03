import { loadEnvConfig } from "@next/env";
import { defineConfig } from "drizzle-kit";

// Načte .env.local stejně jako Next.js.
loadEnvConfig(process.cwd());

// Migrace běží přes přímé (ne-pooled) spojení – doporučení Neonu.
const url = process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL;
if (!url) throw new Error("Chybí DATABASE_URL v .env.local");

export default defineConfig({
  schema: "./src/lib/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: { url },
  strict: true,
});
