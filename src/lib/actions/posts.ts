"use server";

import { eq } from "drizzle-orm";
import { z } from "zod";
import { requireTeacher } from "@/lib/auth/dal";
import { db, schema } from "@/lib/db";
import type { ActionState } from "@/types/action";
import { fromForm, invalid, optionalUrl, refreshAll, requiredText } from "./utils";

const postSchema = z.object({
  title: requiredText("Nadpis", 140),
  body: requiredText("Text", 5000),
  videoUrl: optionalUrl,
});

export async function createPost(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireTeacher();
  const parsed = postSchema.safeParse(fromForm(formData));
  if (!parsed.success) return invalid(parsed.error);
  await db.insert(schema.posts).values(parsed.data);
  refreshAll();
  return { ok: true, message: "Zápis je venku na úvodní stránce." };
}

export async function deletePost(id: number) {
  await requireTeacher();
  await db.delete(schema.posts).where(eq(schema.posts.id, id));
  refreshAll();
}
