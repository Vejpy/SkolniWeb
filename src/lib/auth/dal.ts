import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import type { StudentSession, TeacherSession } from "@/types/session";
import { LOGIN_PATH, SESSION_COOKIE } from "./constants";
import { decrypt } from "./jwt";

/**
 * Data Access Layer pro autorizaci.
 * Proxy dělá jen rychlou „optimistickou" kontrolu – skutečné ověření
 * probíhá tady, v každé stránce i Server Action, která sahá na data.
 */
export const getSession = cache(async () => {
  const store = await cookies();
  return decrypt(store.get(SESSION_COOKIE)?.value);
});

export const requireTeacher = cache(async (): Promise<TeacherSession> => {
  const session = await getSession();
  if (session?.role !== "teacher") redirect(`${LOGIN_PATH}?role=ucitel`);
  return session;
});

export const requireStudent = cache(async (): Promise<StudentSession> => {
  const session = await getSession();
  if (session?.role !== "student") redirect(LOGIN_PATH);
  // Žák mohl být mezitím smazán – ověříme v DB.
  const [row] = await db
    .select({ id: schema.students.id, name: schema.students.name })
    .from(schema.students)
    .where(eq(schema.students.id, session.studentId))
    .limit(1);
  if (!row) redirect("/odhlasit?duvod=zak");
  return { ...session, name: row.name };
});
