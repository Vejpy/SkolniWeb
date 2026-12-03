"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { requireStudent } from "@/lib/auth/dal";
import { db, schema } from "@/lib/db";
import { voterHash } from "@/lib/security";
import type { FeedbackLevel } from "@/types/feedback";

const voteSchema = z.object({
  lessonId: z.number().int().positive(),
  level: z.union([z.literal(0), z.literal(1), z.literal(2)]),
});

/** Anonymní hlas „pochopil/a jsem". Lze ho změnit, ale ne zdvojit. */
export async function voteFeedback(lessonId: number, level: FeedbackLevel) {
  const session = await requireStudent();
  const parsed = voteSchema.parse({ lessonId, level });
  await db
    .insert(schema.feedback)
    .values({ lessonId: parsed.lessonId, level: parsed.level, voterHash: voterHash(session.studentId, parsed.lessonId) })
    .onConflictDoUpdate({
      target: [schema.feedback.lessonId, schema.feedback.voterHash],
      set: { level: parsed.level, createdAt: new Date() },
    });
  refresh();
}
