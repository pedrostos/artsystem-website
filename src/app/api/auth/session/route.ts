import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { clearAuthCookies, resolveSession, setAuthCookies } from "@/lib/auth";
import { REFRESH_TOKEN_COOKIE, SESSION_COOKIE } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function GET() {
  const cookieStore = await cookies();
  const { session, renewed, clear } = await resolveSession(
    cookieStore.get(SESSION_COOKIE)?.value,
    cookieStore.get(REFRESH_TOKEN_COOKIE)?.value,
  );

  const response = NextResponse.json(
    session ? { authenticated: true, user: session.user } : { authenticated: false, user: null },
    { headers: { "Cache-Control": "no-store" } },
  );

  if (renewed) await setAuthCookies(response, renewed);
  if (clear) clearAuthCookies(response);
  return response;
}
