/** Základní údaje o třídě – upravit podle reality. */
export const SITE = {
  className: "7. B",
  schoolYear: "2026/27",
  school: "ZŠ U Lípy (ukázková)",
  authorInitials: "TŠ",
  year: 2026,
} as const;

export function lessonLabel(l: { date: string; subject: string; topic: string }, fmt: (iso: string) => string) {
  return `${fmt(l.date)} · ${l.subject}: ${l.topic}`;
}
