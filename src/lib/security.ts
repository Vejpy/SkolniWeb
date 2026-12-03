import "server-only";
import { createHash, createHmac, randomInt, timingSafeEqual } from "node:crypto";
import { serverEnv } from "@/lib/env";

/** Porovnání řetězců v konstantním čase (proti timing útokům). */
export function safeEqual(a: string, b: string): boolean {
  const ha = createHash("sha256").update(a).digest();
  const hb = createHash("sha256").update(b).digest();
  return timingSafeEqual(ha, hb);
}

/**
 * Anonymní „otisk" hlasu – stejný žák + stejná hodina = stejný hash,
 * ale bez AUTH_SECRET z něj nejde zjistit, o koho jde.
 */
export function voterHash(studentId: number, lessonId: number): string {
  return createHmac("sha256", serverEnv().AUTH_SECRET).update(`vote:${studentId}:${lessonId}`).digest("hex");
}

// Bez znaků, které se pletou (0/O, 1/I/L).
const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

/** Přístupový kód žáka, např. „KVR-7M4P". */
export function generateAccessCode(): string {
  const pick = (n: number) => Array.from({ length: n }, () => ALPHABET[randomInt(ALPHABET.length)]).join("");
  return `${pick(3)}-${pick(4)}`;
}
