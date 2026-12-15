const API_BASE_URL = process.env.ARTSYSTEM_API_URL;
const REQUEST_TIMEOUT_MS = 15000;
const DEFAULT_EXPIRES_IN = 3600;

export interface ApiTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export type TokenResult =
  | { ok: true; tokens: ApiTokens }
  | { ok: false; status: number; error: string; details: string };

async function requestToken(body: Record<string, unknown>): Promise<TokenResult> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/artsystem-api/oauth/token`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      cache: "no-store",
      signal: controller.signal,
    });
  } catch (error) {
    return { ok: false, status: 0, error: String(error), details: "" };
  } finally {
    clearTimeout(timeout);
  }

  const data = await response.json().catch(() => null);
  if (!response.ok || !data?.access_token || !data?.refresh_token) {
    return {
      ok: false,
      status: response.status,
      error: typeof data?.error === "string" ? data.error : "",
      details: typeof data?.details === "string" ? data.details : "",
    };
  }

  const expiresIn =
    typeof data.exp === "number" && typeof data.iat === "number" && data.exp > data.iat
      ? data.exp - data.iat
      : DEFAULT_EXPIRES_IN;

  return {
    ok: true,
    tokens: { accessToken: data.access_token, refreshToken: data.refresh_token, expiresIn },
  };
}

export function loginWithPassword(cpfCnpj: string, username: string, password: string) {
  return requestToken({
    origin: "API",
    cpf_cnpj: cpfCnpj,
    fcmToken: null,
    username,
    password,
    grant_type: "password",
  });
}

export function refreshAccessToken(cpfCnpj: string, refreshToken: string) {
  return requestToken({
    origin: "API",
    cpf_cnpj: cpfCnpj,
    refresh_token: refreshToken,
    grant_type: "refresh_token",
  });
}
