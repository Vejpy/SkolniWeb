"use server";

import { eq } from "drizzle-orm";
import { z } from "zod";
import { requireTeacher } from "@/lib/auth/dal";
import { db, schema } from "@/lib/db";
import type { ActionState } from "@/types/action";
import { fromForm, invalid, optionalId, refreshApp, requiredText } from "./utils";

const materialSchema = z.object({
  title: requiredText("Název", 140),
  kind: z.enum(["pracovni-list", "prezentace", "dokument", "video", "odkaz"]),
  url: z.url("Vlož celý odkaz (např. ze Sdílet → Kopírovat odkaz)"),
  note: z.string().trim().max(500).default(""),
  lessonId: optionalId,
});

export async function createMaterial(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireTeacher();
  const parsed = materialSchema.safeParse(fromForm(formData));
  if (!parsed.success) return invalid(parsed.error);
  await db.insert(schema.materials).values(parsed.data);
  refreshApp();
  return { ok: true, message: "Materiál je nahoře v seznamu." };
}

export async function deleteMaterial(id: number) {
  await requireTeacher();
  await db.delete(schema.materials).where(eq(schema.materials.id, id));
  refreshApp();
}
