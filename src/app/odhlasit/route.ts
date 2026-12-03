import { NextResponse, type NextRequest } from "next/server";
import { LOGIN_PATH, SESSION_COOKIE } from "@/lib/auth/constants";

/** Vynucené odhlášení (např. když byl žák mezitím smazán). Smaže cookie a vrátí na přihlášení. */
export function GET(request: NextRequest) {
  const url = new URL(LOGIN_PATH, request.url);
  const reason = request.nextUrl.searchParams.get("duvod");
  if (reason) url.searchParams.set("chyba", reason);
  const res = NextResponse.redirect(url);
  res.cookies.delete(SESSION_COOKIE);
  return res;
}
