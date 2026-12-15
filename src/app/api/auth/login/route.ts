import { NextResponse } from "next/server";
import { loginWithPassword } from "@/lib/artsystemApi";
import { setAuthCookies } from "@/lib/auth";

export async function POST(request: Request) {
  let body: { cpfCnpj?: string; username?: string; password?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Requisição inválida." }, { status: 400 });
  }

  const cpfCnpj = (body.cpfCnpj ?? "").replace(/\D/g, "");
  const username = (body.username ?? "").trim();
  const password = body.password ?? "";

  if (!cpfCnpj || !username || !password) {
    return NextResponse.json({ error: "Preencha CPF/CNPJ, usuário e senha." }, { status: 400 });
  }

  const result = await loginWithPassword(cpfCnpj, username, password);

  if (!result.ok) {
    if (result.status === 0) {
      console.error("Erro ao conectar na API de autenticação:", result.error);
      return NextResponse.json(
        { error: "Não foi possível conectar ao servidor. Tente novamente em instantes." },
        { status: 502 },
      );
    }

    const isInvalidLogin = /falha de logon|cannot convert|validation failed|no server configuration/i.test(
      result.details,
    );
    if (!isInvalidLogin) {
      console.error("Resposta inesperada da API de autenticação:", result.status, result.error, result.details);
    }
    return NextResponse.json(
      {
        error: isInvalidLogin
          ? "CPF/CNPJ, usuário ou senha inválidos."
          : "Não foi possível realizar o login. Tente novamente.",
      },
      { status: isInvalidLogin ? 401 : 502 },
    );
  }

  const response = NextResponse.json({ user: username });
  await setAuthCookies(response, { user: username, cpfCnpj, tokens: result.tokens });
  return response;
}
