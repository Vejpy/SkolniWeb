import type { ClassEvent } from "@/types/event";
import { EVENT_KIND_LABELS } from "@/types/event";
import { addDaysISO } from "@/lib/format";

const compact = (iso: string) => iso.replaceAll("-", "");

/** URL pro vložení veřejného Google Kalendáře do <iframe>. */
export function calendarEmbedUrl(calendarId: string, mode: "MONTH" | "AGENDA" | "WEEK" = "MONTH"): string {
  const params = new URLSearchParams({
    src: calendarId,
    ctz: "Europe/Prague",
    hl: "cs",
    mode,
    showTitle: "0",
    showPrint: "0",
    showTabs: "1",
    showCalendars: "0",
    showTz: "0",
    wkst: "2",
    color: "#2E7A50",
  });
  return `https://calendar.google.com/calendar/embed?${params.toString()}`;
}

/** Odkaz „Přidat do Google Kalendáře" pro celodenní událost. */
export function addToGoogleCalendarUrl(event: Pick<ClassEvent, "kind" | "title" | "subject" | "date" | "description">): string {
  const label = EVENT_KIND_LABELS[event.kind];
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: `${label}: ${event.title}${event.subject ? ` (${event.subject})` : ""}`,
    dates: `${compact(event.date)}/${compact(addDaysISO(event.date, 1))}`,
    details: event.description || "Naše třída",
    ctz: "Europe/Prague",
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

/** Odkaz, kterým si kdokoli přidá náš ICS feed do Google Kalendáře (Přidat z URL). */
export function subscribeUrl(icsUrl: string): string {
  const webcal = icsUrl.replace(/^https?:/, "webcal:");
  return `https://calendar.google.com/calendar/render?cid=${encodeURIComponent(webcal)}`;
}
