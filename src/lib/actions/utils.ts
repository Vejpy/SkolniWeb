import "server-only";
import { refresh, updateTag } from "next/cache";
import { PUBLIC_TAG } from "@/lib/cache-tags";
import { z } from "zod";
import type { ActionState } from "@/types/action";

export const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Zadej datum");
export const requiredText = (label: string, max = 500) =>
  z.string().trim().min(1, `${label} nesmí být prázdné`).max(max, `${label} je moc dlouhé`);
export const optionalUrl = z
  .string()
  .trim()
  .transform((v) => (v === "" ? null : v))
  .pipe(z.url("Neplatný odkaz").nullable());
export const optionalId = z
  .string()
  .optional()
  .transform((v) => (v ? Number(v) : null))
  .pipe(z.number().int().positive().nullable());

export function fromForm(formData: FormData): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of formData.entries()) if (typeof v === "string") out[k] = v;
  return out;
}

export function invalid(error: z.ZodError): ActionState {
  return { ok: false, message: "Zkontroluj zvýrazněná pole.", fieldErrors: z.flattenError(error).fieldErrors as ActionState["fieldErrors"] };
}

/**
 * Změna dat, která jsou vidět i na veřejných stránkách (úvod, nástěnka, ICS).
 * updateTag zneplatní cache s tagem „public" a zároveň znovu vykreslí aktuální stránku.
 */
export function refreshAll() {
  updateTag(PUBLIC_TAG);
}

/** Změna jen v přihlášené části (ta se necacheuje) – stačí znovu vykreslit aktuální stránku. */
export function refreshApp() {
  refresh();
}
