"use server";

import { eq } from "drizzle-orm";
import { z } from "zod";
import { requireTeacher } from "@/lib/auth/dal";
import { db, schema } from "@/lib/db";
import type { ActionState } from "@/types/action";
import { fromForm, invalid, isoDate, refreshAll, requiredText } from "./utils";

const eventSchema = z.object({
  kind: z.enum(["test", "ukol", "akce"]),
  title: requiredText("Název", 140),
  subject: z.string().trim().max(60).default(""),
  date: isoDate,
  description: z.string().trim().max(1000).default(""),
});

export async function createEvent(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireTeacher();
  const parsed = eventSchema.safeParse(fromForm(formData));
  if (!parsed.success) return invalid(parsed.error);
  await db.insert(schema.events).values(parsed.data);
  refreshAll();
  return { ok: true, message: "Přidáno do rozvrhu." };
}

export async function deleteEvent(id: number) {
  await requireTeacher();
  await db.delete(schema.events).where(eq(schema.events.id, id));
  refreshAll();
}
