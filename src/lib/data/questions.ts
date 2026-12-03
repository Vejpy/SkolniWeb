import "server-only";
import { and, asc, count, desc, eq } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import type { Question, QuestionStatus } from "@/types/question";

const { questions, lessons } = schema;

const columns = {
  id: questions.id,
  text: questions.text,
  status: questions.status,
  answer: questions.answer,
  lessonId: questions.lessonId,
  lessonTopic: lessons.topic,
  createdAt: questions.createdAt,
};

export async function listQuestions(status: QuestionStatus, limit = 100): Promise<Question[]> {
  return db
    .select(columns)
    .from(questions)
    .leftJoin(lessons, eq(questions.lessonId, lessons.id))
    .where(eq(questions.status, status))
    .orderBy(status === "open" ? asc(questions.createdAt) : desc(questions.answeredAt))
    .limit(limit);
}

export async function listQuestionsForLesson(lessonId: number): Promise<Question[]> {
  return db
    .select(columns)
    .from(questions)
    .leftJoin(lessons, eq(questions.lessonId, lessons.id))
    .where(eq(questions.lessonId, lessonId))
    .orderBy(asc(questions.createdAt));
}

export async function countOpenQuestions(): Promise<number> {
  const [{ n }] = await db.select({ n: count() }).from(questions).where(eq(questions.status, "open"));
  return n;
}

/** Zodpovězené dotazy, které vidí žáci (bez ohledu na to, kdo se ptal – vše je anonymní). */
export async function listAnsweredForStudents(limit = 8): Promise<Question[]> {
  return db
    .select(columns)
    .from(questions)
    .leftJoin(lessons, eq(questions.lessonId, lessons.id))
    .where(and(eq(questions.status, "answered")))
    .orderBy(desc(questions.answeredAt))
    .limit(limit);
}
