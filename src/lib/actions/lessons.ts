"use server";

import { eq } from "drizzle-orm";
import { z } from "zod";
import { requireTeacher } from "@/lib/auth/dal";
import { db, schema } from "@/lib/db";
import type { ActionState } from "@/types/action";
import { fromForm, invalid, isoDate, refreshApp, requiredText } from "./utils";

const lessonSchema = z.object({
  date: isoDate,
  subject: requiredText("Předmět", 60),
  topic: requiredText("Téma", 140),
  summary: z.string().trim().max(2000).default(""),
});

export async function createLesson(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireTeacher();
  const parsed = lessonSchema.safeParse(fromForm(formData));
  if (!parsed.success) return invalid(parsed.error);
  await db.insert(schema.lessons).values(parsed.data);
  refreshApp();
  return { ok: true, message: "Hodina je zapsaná." };
}

export async function deleteLesson(id: number) {
  await requireTeacher();
  await db.delete(schema.lessons).where(eq(schema.lessons.id, id));
  refreshApp();
}
