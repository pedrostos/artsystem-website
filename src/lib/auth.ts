import type { NextResponse } from "next/server";
import { refreshAccessToken, type ApiTokens } from "@/lib/artsystemApi";
import {
  API_TOKEN_COOKIE,
  REFRESH_TOKEN_COOKIE,
  SESSION_COOKIE,
  SESSION_MAX_AGE,
  createSessionToken,
  verifySessionToken,
  type SessionData,
} from "@/lib/session";

const REFRESH_MARGIN_SECONDS = 60;

export interface RenewedAuth {
  user: string;
  cpfCnpj: string;
  tokens: ApiTokens;
}

export interface SessionResolution {
  session: SessionData | null;
  renewed?: RenewedAuth;
  clear?: boolean;
}

export async function resolveSession(
  sessionCookie: string | undefined,
  refreshCookie: string | undefined,
): Promise<SessionResolution> {
  const session = await verifySessionToken(sessionCookie);
  if (!session) {
    return { session: null, clear: Boolean(sessionCookie || refreshCookie) };
  }

  const now = Math.floor(Date.now() / 1000);
  if (typeof session.tokenExp === "number" && session.tokenExp - REFRESH_MARGIN_SECONDS > now) {
    return { session };
  }

  if (!refreshCookie) {
    return { session: null, clear: true };
  }

  const result = await refreshAccessToken(session.cpfCnpj, refreshCookie);
  if (!result.ok) {
    if (result.status === 0) {
      console.error("Falha de conexão ao renovar o token:", result.error);
      return { session: null };
    }
    return { session: null, clear: true };
  }

  return {
    session: {
      ...session,
      tokenExp: now + result.tokens.expiresIn,
      exp: now + SESSION_MAX_AGE,
    },
    renewed: { user: session.user, cpfCnpj: session.cpfCnpj, tokens: result.tokens },
  };
}

export async function setAuthCookies(response: NextResponse, auth: RenewedAuth) {
  const base = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
  };

  response.cookies.set(
    SESSION_COOKIE,
    await createSessionToken(auth.user, auth.cpfCnpj, auth.tokens.expiresIn),
    { ...base, maxAge: SESSION_MAX_AGE },
  );
  response.cookies.set(REFRESH_TOKEN_COOKIE, auth.tokens.refreshToken, { ...base, maxAge: SESSION_MAX_AGE });
  response.cookies.set(API_TOKEN_COOKIE, auth.tokens.accessToken, { ...base, maxAge: auth.tokens.expiresIn });
}

export function clearAuthCookies(response: NextResponse) {
  response.cookies.delete(SESSION_COOKIE);
  response.cookies.delete(REFRESH_TOKEN_COOKIE);
  response.cookies.delete(API_TOKEN_COOKIE);
}
