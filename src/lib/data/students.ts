import "server-only";
import { asc, desc, eq, sql } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import type { PracticeNote, Student, StudentOverview } from "@/types/student";

const { students, practiceNotes, quizAttempts } = schema;

const studentColumns = {
  id: students.id,
  name: students.name,
  accessCode: students.accessCode,
  lastSeenAt: students.lastSeenAt,
};

export async function listStudentOverview(): Promise<StudentOverview[]> {
  return db
    .select({
      ...studentColumns,
      // Korelované poddotazy s explicitně kvalifikovanými sloupci (viz poznámka v lessons.ts).
      quizAverage: sql<number | null>`(select round(avg(qa.score::numeric * 100 / nullif(qa.total, 0)))::int from quiz_attempts qa where qa.student_id = "students"."id")`,
      quizCount: sql<number>`(select count(*)::int from quiz_attempts qa where qa.student_id = "students"."id")`,
      openNotes: sql<number>`(select count(*)::int from practice_notes pn where pn.student_id = "students"."id" and not pn.done)`,
      doneNotes: sql<number>`(select count(*)::int from practice_notes pn where pn.student_id = "students"."id" and pn.done)`,
    })
    .from(students)
    .orderBy(asc(students.name));
}

export async function listStudents(): Promise<Pick<Student, "id" | "name">[]> {
  return db.select({ id: students.id, name: students.name }).from(students).orderBy(asc(students.name));
}

export async function getStudent(id: number): Promise<Student | null> {
  const [row] = await db.select(studentColumns).from(students).where(eq(students.id, id)).limit(1);
  return row ?? null;
}

export async function findStudentByCode(code: string): Promise<{ id: number; name: string } | null> {
  const [row] = await db
    .select({ id: students.id, name: students.name })
    .from(students)
    .where(eq(students.accessCode, code))
    .limit(1);
  return row ?? null;
}

const noteColumns = {
  id: practiceNotes.id,
  studentId: practiceNotes.studentId,
  text: practiceNotes.text,
  link: practiceNotes.link,
  done: practiceNotes.done,
  createdAt: practiceNotes.createdAt,
  doneAt: practiceNotes.doneAt,
};

export async function listNotesForStudent(studentId: number): Promise<PracticeNote[]> {
  return db
    .select(noteColumns)
    .from(practiceNotes)
    .where(eq(practiceNotes.studentId, studentId))
    .orderBy(asc(practiceNotes.done), desc(practiceNotes.createdAt));
}

export async function listStudentQuizHistory(studentId: number) {
  return db
    .select({
      quizId: quizAttempts.quizId,
      title: schema.quizzes.title,
      score: quizAttempts.score,
      total: quizAttempts.total,
      createdAt: quizAttempts.createdAt,
    })
    .from(quizAttempts)
    .innerJoin(schema.quizzes, eq(quizAttempts.quizId, schema.quizzes.id))
    .where(eq(quizAttempts.studentId, studentId))
    .orderBy(desc(quizAttempts.createdAt));
}
