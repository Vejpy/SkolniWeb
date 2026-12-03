/** Jedna otázka bleskového kvízu (uložená v DB jako JSON). */
export interface QuizQuestion {
  prompt: string;
  options: string[];
  /** Index správné možnosti v `options`. Nikdy neposílat žákovi před odevzdáním. */
  correct: number;
}

/** Otázka, jak ji vidí žák – bez správné odpovědi. */
export type PublicQuizQuestion = Omit<QuizQuestion, "correct">;

export interface QuizSummary {
  id: number;
  title: string;
  isOpen: boolean;
  questionCount: number;
  attemptCount: number;
  averagePercent: number | null;
  lessonTopic: string | null;
  createdAt: Date;
}

export interface QuizForTeacher {
  id: number;
  title: string;
  isOpen: boolean;
  questions: QuizQuestion[];
  lessonId: number | null;
}

export interface QuizForStudent {
  id: number;
  title: string;
  questions: PublicQuizQuestion[];
}

export interface QuizAttemptRow {
  studentId: number;
  studentName: string;
  score: number;
  total: number;
  answers: number[];
  createdAt: Date;
}

/** Výsledek po odevzdání, který žák uvidí. */
export interface QuizResult {
  score: number;
  total: number;
  review: Array<{
    prompt: string;
    options: string[];
    correct: number;
    chosen: number;
  }>;
}

/** Kvíz v přehledu žáka. */
export interface StudentQuizItem {
  id: number;
  title: string;
  questionCount: number;
  isOpen: boolean;
  attempt: { score: number; total: number } | null;
}
