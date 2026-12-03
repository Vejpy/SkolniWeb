import { NextResponse, type NextRequest } from "next/server";
import { LOGIN_PATH, SESSION_COOKIE, STUDENT_HOME, TEACHER_HOME } from "@/lib/auth/constants";
import { decrypt } from "@/lib/auth/jwt";

/**
 * Optimistická kontrola přístupu – jen čte podepsanou cookie, nesahá do DB.
 * Plná kontrola je v `lib/auth/dal.ts`.
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const session = await decrypt(request.cookies.get(SESSION_COOKIE)?.value);

  if (pathname.startsWith(TEACHER_HOME) && session?.role !== "teacher") {
    const url = new URL(LOGIN_PATH, request.url);
    url.searchParams.set("role", "ucitel");
    return NextResponse.redirect(url);
  }

  if (pathname.startsWith(STUDENT_HOME) && session?.role !== "student") {
    return NextResponse.redirect(new URL(LOGIN_PATH, request.url));
  }

  // Přihlášeného rovnou pošleme do jeho části.
  if (pathname === LOGIN_PATH && session) {
    return NextResponse.redirect(new URL(session.role === "teacher" ? TEACHER_HOME : STUDENT_HOME, request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/ucitel/:path*", "/zak/:path*", "/prihlaseni"],
};
