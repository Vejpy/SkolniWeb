import "server-only";
import { cookies } from "next/headers";
import type { SessionPayload } from "@/types/session";
import { SESSION_COOKIE, SESSION_TTL_DAYS } from "./constants";
import { encrypt } from "./jwt";

type NewSession =
  | { role: "teacher"; name: string }
  | { role: "student"; studentId: number; name: string };

export async function createSession(data: NewSession) {
  const expires = new Date(Date.now() + SESSION_TTL_DAYS * 24 * 60 * 60 * 1000);
  const payload = { ...data, expiresAt: expires.toISOString() } as SessionPayload;
  const token = await encrypt(payload);
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires,
  });
}

export async function deleteSession() {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}
