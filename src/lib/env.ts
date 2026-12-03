import "server-only";
import { z } from "zod";

/**
 * Serverové proměnné prostředí – validované při prvním použití.
 * Tento modul nejde importovat z klientské komponenty (`server-only`),
 * takže se tajné hodnoty nikdy nedostanou do bundlu pro prohlížeč.
 */
const serverSchema = z.object({
  DATABASE_URL: z.url(),
  AUTH_SECRET: z.string().min(32, "AUTH_SECRET musí mít alespoň 32 znaků"),
  TEACHER_EMAIL: z.email(),
  TEACHER_PASSWORD: z.string().min(8),
  TEACHER_NAME: z.string().min(1).default("Třídní učitel"),
});

type ServerEnv = z.infer<typeof serverSchema>;

let cached: ServerEnv | null = null;

export function serverEnv(): ServerEnv {
  if (cached) return cached;
  const parsed = serverSchema.safeParse(process.env);
  if (!parsed.success) {
    const missing = parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("\n  ");
    throw new Error(`Chybné nebo chybějící proměnné prostředí:\n  ${missing}\nZkontroluj .env.local (viz .env.example).`);
  }
  cached = parsed.data;
  return cached;
}
