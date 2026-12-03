const TZ = "Europe/Prague";

/** Dnešní datum v Praze jako `YYYY-MM-DD` (nezávisle na časové zóně serveru). */
export function todayISO(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: TZ }).format(now);
}

export function addDaysISO(iso: string, days: number): string {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

function isoToDate(iso: string) {
  return new Date(`${iso}T12:00:00Z`);
}

/** „út 9. 12." */
export function formatShortDate(iso: string): string {
  return new Intl.DateTimeFormat("cs-CZ", { weekday: "short", day: "numeric", month: "numeric", timeZone: "UTC" }).format(isoToDate(iso));
}

/** „úterý 9. prosince" */
export function formatLongDate(iso: string): string {
  return new Intl.DateTimeFormat("cs-CZ", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(isoToDate(iso));
}

export function formatDateTime(d: Date): string {
  return new Intl.DateTimeFormat("cs-CZ", { day: "numeric", month: "numeric", hour: "2-digit", minute: "2-digit", timeZone: TZ }).format(d);
}

/** Kolik dní zbývá – „dnes", „zítra", „za 3 dny", „před 2 dny". */
export function relativeDays(iso: string, today: string = todayISO()): string {
  const diff = Math.round((isoToDate(iso).getTime() - isoToDate(today).getTime()) / 86_400_000);
  if (diff === 0) return "dnes";
  if (diff === 1) return "zítra";
  if (diff === -1) return "včera";
  if (diff > 1) return diff < 5 ? `za ${diff} dny` : `za ${diff} dní`;
  return `před ${Math.abs(diff)} dny`;
}

/** Skloňování: plural(3, ["otázka", "otázky", "otázek"]) */
export function plural(n: number, forms: [string, string, string]): string {
  if (n === 1) return forms[0];
  if (n >= 2 && n <= 4) return forms[1];
  return forms[2];
}

export function percent(part: number, total: number): number {
  return total === 0 ? 0 : Math.round((part / total) * 100);
}
