"use server";

import { and, eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireStudent, requireTeacher } from "@/lib/auth/dal";
import { db, schema } from "@/lib/db";
import { generateAccessCode } from "@/lib/security";
import type { ActionState } from "@/types/action";
import { fromForm, invalid, optionalUrl, refreshApp, requiredText } from "./utils";

async function uniqueCode(): Promise<string> {
  for (let i = 0; i < 5; i++) {
    const code = generateAccessCode();
    const [hit] = await db.select({ id: schema.students.id }).from(schema.students).where(eq(schema.students.accessCode, code)).limit(1);
    if (!hit) return code;
  }
  throw new Error("Nepodařilo se vygenerovat unikátní kód");
}

const studentSchema = z.object({ name: requiredText("Jméno", 80) });

export async function createStudent(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireTeacher();
  const parsed = studentSchema.safeParse(fromForm(formData));
  if (!parsed.success) return invalid(parsed.error);
  const accessCode = await uniqueCode();
  await db.insert(schema.students).values({ name: parsed.data.name, accessCode });
  refreshApp();
  return { ok: true, message: `${parsed.data.name} má kód ${accessCode}.` };
}

export async function regenerateCode(id: number) {
  await requireTeacher();
  await db.update(schema.students).set({ accessCode: await uniqueCode() }).where(eq(schema.students.id, id));
  refreshApp();
}

export async function deleteStudent(id: number) {
  await requireTeacher();
  await db.delete(schema.students).where(eq(schema.students.id, id));
  refreshApp();
  redirect("/ucitel/zaci");
}

const noteSchema = z.object({
  text: requiredText("Vzkaz", 600),
  link: optionalUrl,
});

/** „Procvič si tohle" – individuální vzkaz konkrétnímu žákovi. */
export async function addPracticeNote(studentId: number, _prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireTeacher();
  const parsed = noteSchema.safeParse(fromForm(formData));
  if (!parsed.success) return invalid(parsed.error);
  await db.insert(schema.practiceNotes).values({ studentId, text: parsed.data.text, link: parsed.data.link });
  refreshApp();
  return { ok: true, message: "Vzkaz odeslán – žák ho uvidí v přehledu." };
}

export async function deletePracticeNote(id: number) {
  await requireTeacher();
  await db.delete(schema.practiceNotes).where(eq(schema.practiceNotes.id, id));
  refreshApp();
}

/** Žák si odškrtne vlastní vzkaz (jen svůj – kontrola studentId). */
export async function toggleMyNote(id: number, done: boolean) {
  const session = await requireStudent();
  await db
    .update(schema.practiceNotes)
    .set({ done, doneAt: done ? new Date() : null })
    .where(and(eq(schema.practiceNotes.id, id), eq(schema.practiceNotes.studentId, session.studentId)));
  refreshApp();
}
