import "server-only";
import { asc, desc, gte, lt } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import type { ClassEvent } from "@/types/event";

const { events } = schema;
const columns = {
  id: events.id,
  kind: events.kind,
  title: events.title,
  subject: events.subject,
  date: events.date,
  description: events.description,
};

export async function listUpcomingEvents(today: string, limit = 20): Promise<ClassEvent[]> {
  return db.select(columns).from(events).where(gte(events.date, today)).orderBy(asc(events.date), asc(events.id)).limit(limit);
}

export async function listPastEvents(today: string, limit = 10): Promise<ClassEvent[]> {
  return db.select(columns).from(events).where(lt(events.date, today)).orderBy(desc(events.date)).limit(limit);
}

/** Vše pro ICS feed (posledních ~100 záznamů stačí). */
export async function listAllEvents(limit = 200): Promise<ClassEvent[]> {
  return db.select(columns).from(events).orderBy(desc(events.date)).limit(limit);
}
