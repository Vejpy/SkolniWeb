import "server-only";
import { cache } from "react";
import { and, asc, count, desc, eq, gte, inArray, lt, sql } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import { voterHash } from "@/lib/security";
import type { FeedbackLevel, FeedbackSummary } from "@/types/feedback";
import type { Lesson, LessonWithFeedback, StudentLesson } from "@/types/lesson";

const { lessons, feedback, questions } = schema;

const lessonColumns = {
  id: lessons.id,
  date: lessons.date,
  subject: lessons.subject,
  topic: lessons.topic,
  summary: lessons.summary,
};

const emptySummary = (): FeedbackSummary => ({ understood: 0, partly: 0, lost: 0, total: 0 });

async function feedbackFor(lessonIds: number[]): Promise<Map<number, FeedbackSummary>> {
  const map = new Map<number, FeedbackSummary>();
  if (lessonIds.length === 0) return map;
  const rows = await db
    .select({ lessonId: feedback.lessonId, level: feedback.level, n: count() })
    .from(feedback)
    .where(inArray(feedback.lessonId, lessonIds))
    .groupBy(feedback.lessonId, feedback.level);
  for (const r of rows) {
    const s = map.get(r.lessonId) ?? emptySummary();
    if (r.level === 2) s.understood += r.n;
    else if (r.level === 1) s.partly += r.n;
    else s.lost += r.n;
    s.total += r.n;
    map.set(r.lessonId, s);
  }
  return map;
}

export async function listLessonsWithFeedback(limit = 30): Promise<LessonWithFeedback[]> {
  const rows = await db
    .select({
      ...lessonColumns,
      // Pozor: v korelovaném poddotazu musí být sloupce kvalifikované – Drizzle u dotazu
      // nad jednou tabulkou název tabulky vynechává.
      openQuestions: sql<number>`(select count(*)::int from questions q where q.lesson_id = "lessons"."id" and q.status = 'open')`,
    })
    .from(lessons)
    .orderBy(desc(lessons.date), desc(lessons.id))
    .limit(limit);
  const fb = await feedbackFor(rows.map((r) => r.id));
  return rows.map((r) => ({ ...r, feedback: fb.get(r.id) ?? emptySummary() }));
}

/** `cache` – generateMetadata i stránka sdílí jeden dotaz v rámci požadavku. */
export const getLesson = cache(async (id: number): Promise<LessonWithFeedback | null> => {
  const [row] = await db.select(lessonColumns).from(lessons).where(eq(lessons.id, id)).limit(1);
  if (!row) return null;
  const fb = await feedbackFor([id]);
  const [{ n }] = await db
    .select({ n: count() })
    .from(questions)
    .where(and(eq(questions.lessonId, id), eq(questions.status, "open")));
  return { ...row, feedback: fb.get(id) ?? emptySummary(), openQuestions: n };
});

/** Pro výběr v selectu (materiály, kvízy, dotazy). */
export async function listLessonOptions(limit = 40): Promise<Pick<Lesson, "id" | "date" | "topic" | "subject">[]> {
  return db
    .select({ id: lessons.id, date: lessons.date, topic: lessons.topic, subject: lessons.subject })
    .from(lessons)
    .orderBy(desc(lessons.date), desc(lessons.id))
    .limit(limit);
}

export async function listLessonsForStudent(studentId: number, limit = 20): Promise<StudentLesson[]> {
  const rows = await db
    .select({
      ...lessonColumns,
      materialCount: sql<number>`(select count(*)::int from materials m where m.lesson_id = "lessons"."id")`,
    })
    .from(lessons)
    .orderBy(desc(lessons.date), desc(lessons.id))
    .limit(limit);
  if (rows.length === 0) return [];

  // Vlastní hlas dohledáme přes anonymní hash – v DB není studentId.
  const hashes = rows.map((r) => voterHash(studentId, r.id));
  const votes = await db
    .select({ lessonId: feedback.lessonId, level: feedback.level })
    .from(feedback)
    .where(inArray(feedback.voterHash, hashes));
  const byLesson = new Map(votes.map((v) => [v.lessonId, v.level as FeedbackLevel]));
  return rows.map((r) => ({ ...r, myVote: byLesson.get(r.id) ?? null }));
}

export async function getTodayOrNextLesson(today: string): Promise<Lesson | null> {
  const [row] = await db.select(lessonColumns).from(lessons).where(gte(lessons.date, today)).orderBy(asc(lessons.date)).limit(1);
  return row ?? null;
}

/** Poslední hodina PŘED dneškem („jak to šlo minule"). */
export async function getLastLesson(today: string): Promise<Lesson | null> {
  const [row] = await db.select(lessonColumns).from(lessons).where(lt(lessons.date, today)).orderBy(desc(lessons.date), desc(lessons.id)).limit(1);
  return row ?? null;
}
