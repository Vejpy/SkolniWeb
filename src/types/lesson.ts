import type { FeedbackLevel, FeedbackSummary } from "./feedback";

export interface Lesson {
  id: number;
  /** ISO datum `YYYY-MM-DD` */
  date: string;
  subject: string;
  topic: string;
  summary: string;
}

export interface LessonWithFeedback extends Lesson {
  feedback: FeedbackSummary;
  openQuestions: number;
}

/** Hodina, jak ji vidí žák – včetně jeho vlastního (anonymního) hlasu. */
export interface StudentLesson extends Lesson {
  myVote: FeedbackLevel | null;
  materialCount: number;
}
