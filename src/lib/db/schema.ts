import {
  boolean,
  date,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  serial,
  smallint,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import type { QuizQuestion } from "@/types/quiz";

/* ─── Číselníky ─────────────────────────────────────────────── */

export const eventKind = pgEnum("event_kind", ["test", "ukol", "akce"]);
export const materialKind = pgEnum("material_kind", [
  "pracovni-list",
  "prezentace",
  "dokument",
  "video",
  "odkaz",
]);
export const questionStatus = pgEnum("question_status", ["open", "answered"]);

/* ─── Žáci ──────────────────────────────────────────────────── */

export const students = pgTable("students", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  accessCode: text("access_code").notNull().unique(),
  lastSeenAt: timestamp("last_seen_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/* ─── Hodiny ────────────────────────────────────────────────── */

export const lessons = pgTable(
  "lessons",
  {
    id: serial("id").primaryKey(),
    date: date("date", { mode: "string" }).notNull(),
    subject: text("subject").notNull(),
    topic: text("topic").notNull(),
    summary: text("summary").notNull().default(""),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("lessons_date_idx").on(t.date)],
);

/* ─── Testy, úkoly, akce ────────────────────────────────────── */

export const events = pgTable(
  "events",
  {
    id: serial("id").primaryKey(),
    kind: eventKind("kind").notNull(),
    title: text("title").notNull(),
    subject: text("subject").notNull().default(""),
    date: date("date", { mode: "string" }).notNull(),
    description: text("description").notNull().default(""),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("events_date_idx").on(t.date)],
);

/* ─── Materiály (Google Disk a další odkazy) ────────────────── */

export const materials = pgTable("materials", {
  id: serial("id").primaryKey(),
  lessonId: integer("lesson_id").references(() => lessons.id, { onDelete: "set null" }),
  title: text("title").notNull(),
  kind: materialKind("kind").notNull(),
  url: text("url").notNull(),
  note: text("note").notNull().default(""),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/* ─── Anonymní zpětná vazba „pochopil/a jsem" ───────────────── */
// voter_hash = HMAC(AUTH_SECRET, studentId:lessonId) – zabrání dvojímu hlasování,
// ale z databáze nejde zpětně zjistit, kdo jak hlasoval.

export const feedback = pgTable(
  "feedback",
  {
    id: serial("id").primaryKey(),
    lessonId: integer("lesson_id")
      .notNull()
      .references(() => lessons.id, { onDelete: "cascade" }),
    level: smallint("level").notNull(), // 2 = rozumím, 1 = napůl, 0 = nerozumím
    voterHash: text("voter_hash").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("feedback_vote_uq").on(t.lessonId, t.voterHash)],
);

/* ─── Anonymní dotazy na začátek hodiny ─────────────────────── */

export const questions = pgTable(
  "questions",
  {
    id: serial("id").primaryKey(),
    lessonId: integer("lesson_id").references(() => lessons.id, { onDelete: "set null" }),
    text: text("text").notNull(),
    status: questionStatus("status").notNull().default("open"),
    answer: text("answer"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    answeredAt: timestamp("answered_at", { withTimezone: true }),
  },
  (t) => [index("questions_status_idx").on(t.status)],
);

/* ─── Bleskové kvízy ────────────────────────────────────────── */

export const quizzes = pgTable("quizzes", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  lessonId: integer("lesson_id").references(() => lessons.id, { onDelete: "set null" }),
  questions: jsonb("questions").$type<QuizQuestion[]>().notNull(),
  isOpen: boolean("is_open").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const quizAttempts = pgTable(
  "quiz_attempts",
  {
    id: serial("id").primaryKey(),
    quizId: integer("quiz_id")
      .notNull()
      .references(() => quizzes.id, { onDelete: "cascade" }),
    studentId: integer("student_id")
      .notNull()
      .references(() => students.id, { onDelete: "cascade" }),
    answers: jsonb("answers").$type<number[]>().notNull(),
    score: integer("score").notNull(),
    total: integer("total").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("quiz_attempt_uq").on(t.quizId, t.studentId)],
);

/* ─── Individuální „procvič si" vzkazy ──────────────────────── */

export const practiceNotes = pgTable(
  "practice_notes",
  {
    id: serial("id").primaryKey(),
    studentId: integer("student_id")
      .notNull()
      .references(() => students.id, { onDelete: "cascade" }),
    text: text("text").notNull(),
    link: text("link"),
    done: boolean("done").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    doneAt: timestamp("done_at", { withTimezone: true }),
  },
  (t) => [index("practice_notes_student_idx").on(t.studentId)],
);

/* ─── Připomínky pro rodiče ─────────────────────────────────── */

export const reminders = pgTable("reminders", {
  id: serial("id").primaryKey(),
  text: text("text").notNull(),
  dueDate: date("due_date", { mode: "string" }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/* ─── Deník třídy (blog na veřejné stránce) ─────────────────── */

export const posts = pgTable("posts", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  body: text("body").notNull(),
  videoUrl: text("video_url"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});
