/** 2 = rozumím, 1 = napůl, 0 = nerozumím */
export type FeedbackLevel = 0 | 1 | 2;

export interface FeedbackSummary {
  understood: number;
  partly: number;
  lost: number;
  total: number;
}

export const FEEDBACK_LABELS: Record<FeedbackLevel, string> = {
  2: "Rozumím",
  1: "Napůl",
  0: "Nerozumím",
};
