"use server";

import { eq } from "drizzle-orm";
import { z } from "zod";
import { requireTeacher } from "@/lib/auth/dal";
import { db, schema } from "@/lib/db";
import type { ActionState } from "@/types/action";
import { fromForm, invalid, isoDate, refreshAll, requiredText } from "./utils";

const reminderSchema = z.object({
  text: requiredText("Připomínka", 400),
  dueDate: isoDate,
});

export async function createReminder(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireTeacher();
  const parsed = reminderSchema.safeParse(fromForm(formData));
  if (!parsed.success) return invalid(parsed.error);
  await db.insert(schema.reminders).values(parsed.data);
  refreshAll();
  return { ok: true, message: "Připomínka visí na nástěnce pro rodiče." };
}

export async function deleteReminder(id: number) {
  await requireTeacher();
  await db.delete(schema.reminders).where(eq(schema.reminders.id, id));
  refreshAll();
}
