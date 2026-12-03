export type QuestionStatus = "open" | "answered";

export interface Question {
  id: number;
  text: string;
  status: QuestionStatus;
  answer: string | null;
  lessonId: number | null;
  lessonTopic: string | null;
  createdAt: Date;
}
