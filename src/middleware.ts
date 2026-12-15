import { NextResponse, type NextRequest } from "next/server";
import { clearAuthCookies, resolveSession, setAuthCookies } from "@/lib/auth";
import { REFRESH_TOKEN_COOKIE, SESSION_COOKIE } from "@/lib/session";

export async function middleware(request: NextRequest) {
  const { session, renewed, clear } = await resolveSession(
    request.cookies.get(SESSION_COOKIE)?.value,
    request.cookies.get(REFRESH_TOKEN_COOKIE)?.value,
  );

  if (session) {
    const response = NextResponse.next();
    if (renewed) await setAuthCookies(response, renewed);
    return response;
  }

  const loginUrl = new URL("/login", request.url);
  loginUrl.searchParams.set("next", request.nextUrl.pathname + request.nextUrl.search);
  const response = NextResponse.redirect(loginUrl);
  if (clear) clearAuthCookies(response);
  return response;
}

export const config = {
  matcher: ["/documentos/:path*"],
};
