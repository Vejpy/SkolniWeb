import { jwtVerify, SignJWT } from "jose";
import type { SessionPayload } from "@/types/session";

/**
 * Podepisování a ověření session tokenu (HS256).
 * Bez importu `server-only`, aby šel použít i v `proxy.ts`.
 * Klíč čteme z process.env, takže do klienta se nikdy nedostane.
 */
function key() {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) throw new Error("AUTH_SECRET chybí nebo je příliš krátký");
  return new TextEncoder().encode(secret);
}

export async function encrypt(payload: SessionPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(new Date(payload.expiresAt))
    .sign(key());
}

export async function decrypt(token: string | undefined): Promise<SessionPayload | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key(), { algorithms: ["HS256"] });
    if (payload.role === "teacher" || payload.role === "student") {
      return payload as unknown as SessionPayload;
    }
    return null;
  } catch {
    return null;
  }
}
