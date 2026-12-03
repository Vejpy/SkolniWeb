import { cacheLife, cacheTag } from "next/cache";
import { PUBLIC_TAG } from "@/lib/cache-tags";
import { listAllEvents } from "@/lib/data/events";
import { addDaysISO } from "@/lib/format";
import { publicEnv } from "@/lib/public-env";
import { SITE } from "@/lib/site";
import { EVENT_KIND_LABELS } from "@/types/event";

/**
 * ICS feed testů a úkolů. Google Kalendář si ho umí odebírat (Přidat kalendář → Z adresy URL),
 * takže se všechno, co učitel zadá tady, samo objeví v kalendáři rodičů i žáků.
 * Obsah se generuje v cache (tag „public") – po změně termínu se zneplatní.
 */

const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
const compact = (iso: string) => iso.replaceAll("-", "");

/** RFC 5545: řádky delší než 75 bajtů se zalamují. */
function fold(line: string) {
  const out: string[] = [];
  let rest = line;
  while (Buffer.byteLength(rest, "utf8") > 74) {
    let cut = 74;
    while (Buffer.byteLength(rest.slice(0, cut), "utf8") > 74) cut--;
    out.push(rest.slice(0, cut));
    rest = ` ${rest.slice(cut)}`;
  }
  out.push(rest);
  return out.join("\r\n");
}

async function buildCalendar(): Promise<string> {
  "use cache";
  cacheLife("minutes");
  cacheTag(PUBLIC_TAG);

  const events = await listAllEvents();
  const host = new URL(publicEnv.siteUrl).host;
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Nase trida//CS",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:${esc(`Naše třída ${SITE.className}`)}`,
    "X-WR-TIMEZONE:Europe/Prague",
    ...events.flatMap((e) => [
      "BEGIN:VEVENT",
      `UID:event-${e.id}@${host}`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${compact(e.date)}`,
      `DTEND;VALUE=DATE:${compact(addDaysISO(e.date, 1))}`,
      `SUMMARY:${esc(`${EVENT_KIND_LABELS[e.kind]}: ${e.title}${e.subject ? ` (${e.subject})` : ""}`)}`,
      ...(e.description ? [`DESCRIPTION:${esc(e.description)}`] : []),
      `CATEGORIES:${EVENT_KIND_LABELS[e.kind]}`,
      "END:VEVENT",
    ]),
    "END:VCALENDAR",
  ];

  return lines.map(fold).join("\r\n") + "\r\n";
}

export async function GET() {
  return new Response(await buildCalendar(), {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'inline; filename="nase-trida.ics"',
    },
  });
}
