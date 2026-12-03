"use server";

import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { z } from "zod";
import { STUDENT_HOME, TEACHER_HOME, LOGIN_PATH } from "@/lib/auth/constants";
import { createSession, deleteSession } from "@/lib/auth/session";
import { findStudentByCode } from "@/lib/data/students";
import { db, schema } from "@/lib/db";
import { serverEnv } from "@/lib/env";
import { safeEqual } from "@/lib/security";
import type { ActionState } from "@/types/action";
import { fromForm, invalid } from "./utils";

const teacherSchema = z.object({
  email: z.email("Zadej e-mail"),
  password: z.string().min(1, "Zadej heslo"),
});

export async function loginTeacher(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = teacherSchema.safeParse(fromForm(formData));
  if (!parsed.success) return invalid(parsed.error);

  const env = serverEnv();
  const emailOk = safeEqual(parsed.data.email.toLowerCase(), env.TEACHER_EMAIL.toLowerCase());
  const passOk = safeEqual(parsed.data.password, env.TEACHER_PASSWORD);
  if (!emailOk || !passOk) {
    // Malé zpoždění zpomalí hádání hesla.
    await new Promise((r) => setTimeout(r, 600));
    return { ok: false, message: "E-mail nebo heslo nesedí." };
  }

  await createSession({ role: "teacher", name: env.TEACHER_NAME });
  redirect(TEACHER_HOME);
}

const studentSchema = z.object({
  code: z
    .string()
    .trim()
    .toUpperCase()
    .transform((v) => v.replace(/\s+/g, "").replace(/^([A-Z0-9]{3})([A-Z0-9]{4})$/, "$1-$2"))
    .pipe(z.string().regex(/^[A-Z0-9]{3}-[A-Z0-9]{4}$/, "Kód má tvar ABC-1234")),
});

export async function loginStudent(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = studentSchema.safeParse(fromForm(formData));
  if (!parsed.success) return invalid(parsed.error);

  const student = await findStudentByCode(parsed.data.code);
  if (!student) {
    await new Promise((r) => setTimeout(r, 400));
    return { ok: false, message: "Tenhle kód neznáme. Opiš ho přesně podle lístečku." };
  }

  await db.update(schema.students).set({ lastSeenAt: new Date() }).where(eq(schema.students.id, student.id));
  await createSession({ role: "student", studentId: student.id, name: student.name });
  redirect(STUDENT_HOME);
}

export async function logout() {
  await deleteSession();
  redirect(LOGIN_PATH);
}
