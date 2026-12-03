import "server-only";
import { asc, desc, gte, lt } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import type { Reminder } from "@/types/reminder";

const { reminders } = schema;
const columns = { id: reminders.id, text: reminders.text, dueDate: reminders.dueDate };

export async function listUpcomingReminders(today: string, limit = 20): Promise<Reminder[]> {
  return db.select(columns).from(reminders).where(gte(reminders.dueDate, today)).orderBy(asc(reminders.dueDate), asc(reminders.id)).limit(limit);
}

export async function listPastReminders(today: string, limit = 10): Promise<Reminder[]> {
  return db.select(columns).from(reminders).where(lt(reminders.dueDate, today)).orderBy(desc(reminders.dueDate)).limit(limit);
}
