"use server";

import { eq } from "drizzle-orm";
import { z } from "zod";
import { requireStudent, requireTeacher } from "@/lib/auth/dal";
import { db, schema } from "@/lib/db";
import type { ActionState } from "@/types/action";
import { fromForm, invalid, optionalId, refreshApp, requiredText } from "./utils";

const askSchema = z.object({
  text: requiredText("Dotaz", 500),
  lessonId: optionalId,
});

/** Žák pošle anonymní dotaz – ukládá se BEZ jeho ID. */
export async function askQuestion(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireStudent();
  const parsed = askSchema.safeParse(fromForm(formData));
  if (!parsed.success) return invalid(parsed.error);
  await db.insert(schema.questions).values({ text: parsed.data.text, lessonId: parsed.data.lessonId });
  refreshApp();
  return { ok: true, message: "Odesláno. Projdeme to na začátku hodiny." };
}

export async function answerQuestion(id: number, formData: FormData) {
  await requireTeacher();
  const answer = String(formData.get("answer") ?? "").trim().slice(0, 1000);
  await db
    .update(schema.questions)
    .set({ status: "answered", answer: answer || null, answeredAt: new Date() })
    .where(eq(schema.questions.id, id));
  refreshApp();
}

/** Rychlé „probráno" z režimu tabule (bez psané odpovědi). */
export async function markQuestionDone(id: number) {
  await requireTeacher();
  await db.update(schema.questions).set({ status: "answered", answeredAt: new Date() }).where(eq(schema.questions.id, id));
  refreshApp();
}

export async function reopenQuestion(id: number) {
  await requireTeacher();
  await db.update(schema.questions).set({ status: "open", answeredAt: null }).where(eq(schema.questions.id, id));
  refreshApp();
}

export async function deleteQuestion(id: number) {
  await requireTeacher();
  await db.delete(schema.questions).where(eq(schema.questions.id, id));
  refreshApp();
}
