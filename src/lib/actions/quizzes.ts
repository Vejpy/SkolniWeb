"use server";

import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireStudent, requireTeacher } from "@/lib/auth/dal";
import { getStudentAttempt } from "@/lib/data/quizzes";
import { db, schema } from "@/lib/db";
import type { ActionState } from "@/types/action";
import type { QuizResult } from "@/types/quiz";
import { fromForm, invalid, optionalId, refreshApp, requiredText } from "./utils";

const questionSchema = z
  .object({
    prompt: requiredText("Otázka", 300),
    options: z.array(z.string().trim().min(1, "Možnost nesmí být prázdná").max(160)).min(2, "Aspoň dvě možnosti").max(5),
    correct: z.number().int().min(0),
  })
  .refine((q) => q.correct < q.options.length, { message: "Vyber správnou odpověď", path: ["correct"] });

const quizSchema = z.object({
  title: requiredText("Název", 120),
  lessonId: optionalId,
  questions: z
    .string()
    .transform((s, ctx) => {
      try {
        return JSON.parse(s) as unknown;
      } catch {
        ctx.addIssue({ code: "custom", message: "Otázky se nepodařilo načíst" });
        return z.NEVER;
      }
    })
    .pipe(z.array(questionSchema).min(1, "Přidej aspoň jednu otázku").max(15)),
  open: z.string().optional(),
});

export async function createQuiz(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireTeacher();
  const parsed = quizSchema.safeParse(fromForm(formData));
  if (!parsed.success) {
    const state = invalid(parsed.error);
    const qIssue = parsed.error.issues.find((i) => i.path[0] === "questions");
    return qIssue ? { ...state, message: `Otázky: ${qIssue.message}` } : state;
  }
  const [row] = await db
    .insert(schema.quizzes)
    .values({
      title: parsed.data.title,
      lessonId: parsed.data.lessonId,
      questions: parsed.data.questions,
      isOpen: parsed.data.open === "on",
    })
    .returning({ id: schema.quizzes.id });
  refreshApp();
  redirect(`/ucitel/kvizy/${row.id}`);
}

export async function setQuizOpen(id: number, isOpen: boolean) {
  await requireTeacher();
  await db.update(schema.quizzes).set({ isOpen }).where(eq(schema.quizzes.id, id));
  refreshApp();
}

export async function deleteQuiz(id: number) {
  await requireTeacher();
  await db.delete(schema.quizzes).where(eq(schema.quizzes.id, id));
  refreshApp();
  redirect("/ucitel/kvizy");
}

/** Odevzdání kvízu žákem – hodnotí se jen na serveru. */
export async function submitQuiz(quizId: number, answers: number[]): Promise<QuizResult | { error: string }> {
  const session = await requireStudent();
  const [quiz] = await db
    .select({ questions: schema.quizzes.questions, isOpen: schema.quizzes.isOpen })
    .from(schema.quizzes)
    .where(eq(schema.quizzes.id, quizId))
    .limit(1);
  if (!quiz) return { error: "Kvíz už neexistuje." };

  const existing = await getStudentAttempt(quizId, session.studentId);
  if (existing) return { error: "Tenhle kvíz už máš odevzdaný." };
  if (!quiz.isOpen) return { error: "Kvíz je už zavřený." };

  const clean = z.array(z.number().int().min(-1)).length(quiz.questions.length).safeParse(answers);
  if (!clean.success) return { error: "Odpověz prosím na všechny otázky." };

  const review = quiz.questions.map((q, i) => ({ prompt: q.prompt, options: q.options, correct: q.correct, chosen: clean.data[i] }));
  const score = review.filter((r) => r.chosen === r.correct).length;

  await db
    .insert(schema.quizAttempts)
    .values({ quizId, studentId: session.studentId, answers: clean.data, score, total: review.length })
    .onConflictDoNothing();
  refreshApp();
  return { score, total: review.length, review };
}
