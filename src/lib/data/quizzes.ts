import "server-only";
import { and, avg, count, desc, eq, sql } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import type { QuizAttemptRow, QuizForStudent, QuizForTeacher, QuizSummary, StudentQuizItem } from "@/types/quiz";

const { quizzes, quizAttempts, lessons, students } = schema;

export async function listQuizSummaries(): Promise<QuizSummary[]> {
  const rows = await db
    .select({
      id: quizzes.id,
      title: quizzes.title,
      isOpen: quizzes.isOpen,
      questions: quizzes.questions,
      lessonTopic: lessons.topic,
      createdAt: quizzes.createdAt,
      attemptCount: sql<number>`(select count(*)::int from quiz_attempts qa where qa.quiz_id = "quizzes"."id")`,
      averagePercent: sql<number | null>`(select round(avg(qa.score::numeric * 100 / nullif(qa.total, 0)))::int from quiz_attempts qa where qa.quiz_id = "quizzes"."id")`,
    })
    .from(quizzes)
    .leftJoin(lessons, eq(quizzes.lessonId, lessons.id))
    .orderBy(desc(quizzes.createdAt));
  return rows.map(({ questions, ...r }) => ({ ...r, questionCount: questions.length }));
}

export async function getQuizForTeacher(id: number): Promise<QuizForTeacher | null> {
  const [row] = await db
    .select({ id: quizzes.id, title: quizzes.title, isOpen: quizzes.isOpen, questions: quizzes.questions, lessonId: quizzes.lessonId })
    .from(quizzes)
    .where(eq(quizzes.id, id))
    .limit(1);
  return row ?? null;
}

export async function listAttempts(quizId: number): Promise<QuizAttemptRow[]> {
  return db
    .select({
      studentId: quizAttempts.studentId,
      studentName: students.name,
      score: quizAttempts.score,
      total: quizAttempts.total,
      answers: quizAttempts.answers,
      createdAt: quizAttempts.createdAt,
    })
    .from(quizAttempts)
    .innerJoin(students, eq(quizAttempts.studentId, students.id))
    .where(eq(quizAttempts.quizId, quizId))
    .orderBy(students.name);
}

/** Kvíz pro žáka – správné odpovědi se z odpovědi serveru odstraní. */
export async function getQuizForStudent(id: number): Promise<QuizForStudent | null> {
  const [row] = await db
    .select({ id: quizzes.id, title: quizzes.title, questions: quizzes.questions })
    .from(quizzes)
    .where(and(eq(quizzes.id, id), eq(quizzes.isOpen, true)))
    .limit(1);
  if (!row) return null;
  return { id: row.id, title: row.title, questions: row.questions.map(({ prompt, options }) => ({ prompt, options })) };
}

export async function listQuizzesForStudent(studentId: number): Promise<StudentQuizItem[]> {
  const rows = await db
    .select({
      id: quizzes.id,
      title: quizzes.title,
      isOpen: quizzes.isOpen,
      questions: quizzes.questions,
      score: quizAttempts.score,
      total: quizAttempts.total,
    })
    .from(quizzes)
    .leftJoin(quizAttempts, and(eq(quizAttempts.quizId, quizzes.id), eq(quizAttempts.studentId, studentId)))
    .orderBy(desc(quizzes.isOpen), desc(quizzes.createdAt))
    .limit(20);
  return rows
    .filter((r) => r.isOpen || r.score !== null)
    .map((r) => ({
      id: r.id,
      title: r.title,
      isOpen: r.isOpen,
      questionCount: r.questions.length,
      attempt: r.score !== null && r.total !== null ? { score: r.score, total: r.total } : null,
    }));
}

export async function getStudentAttempt(quizId: number, studentId: number) {
  const [row] = await db
    .select({ answers: quizAttempts.answers, score: quizAttempts.score, total: quizAttempts.total })
    .from(quizAttempts)
    .where(and(eq(quizAttempts.quizId, quizId), eq(quizAttempts.studentId, studentId)))
    .limit(1);
  return row ?? null;
}

export async function countOpenQuizzes(): Promise<number> {
  const [{ n }] = await db.select({ n: count() }).from(quizzes).where(eq(quizzes.isOpen, true));
  return n;
}

export async function classQuizAverage(): Promise<number | null> {
  const [{ a }] = await db
    .select({ a: avg(sql`${quizAttempts.score}::numeric * 100 / nullif(${quizAttempts.total}, 0)`) })
    .from(quizAttempts);
  return a === null ? null : Math.round(Number(a));
}

/** Rekonstrukce výsledku pro žáka, který už kvíz odevzdal (správné odpovědi až po odevzdání). */
export async function getQuizReview(quizId: number, studentId: number) {
  const [row] = await db
    .select({ title: quizzes.title, questions: quizzes.questions, answers: quizAttempts.answers, score: quizAttempts.score, total: quizAttempts.total })
    .from(quizAttempts)
    .innerJoin(quizzes, eq(quizAttempts.quizId, quizzes.id))
    .where(and(eq(quizAttempts.quizId, quizId), eq(quizAttempts.studentId, studentId)))
    .limit(1);
  if (!row) return null;
  return {
    title: row.title,
    result: {
      score: row.score,
      total: row.total,
      review: row.questions.map((q, i) => ({ prompt: q.prompt, options: q.options, correct: q.correct, chosen: row.answers[i] ?? -1 })),
    },
  };
}
