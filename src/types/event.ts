export type EventKind = "test" | "ukol" | "akce";

export interface ClassEvent {
  id: number;
  kind: EventKind;
  title: string;
  subject: string;
  /** ISO datum `YYYY-MM-DD` */
  date: string;
  description: string;
}

export const EVENT_KIND_LABELS: Record<EventKind, string> = {
  test: "Test",
  ukol: "Úkol",
  akce: "Akce",
};
