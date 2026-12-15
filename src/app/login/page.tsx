"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";

function formatCpfCnpj(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 15);
  if (digits.length <= 11) {
    return digits
      .replace(/(\d{3})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
  }
  if (digits.length <= 14) {
    return digits
      .replace(/(\d{2})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d)/, "$1/$2")
      .replace(/(\d{4})(\d{1,2})$/, "$1-$2");
  }
  return digits;
}

function safeNext(next: string | null): string {
  if (!next || typeof window === "undefined") return "/documentos";
  try {
    const url = new URL(next, window.location.origin);
    if (url.origin !== window.location.origin) return "/documentos";
    return url.pathname + url.search + url.hash;
  } catch {
    return "/documentos";
  }
}

const inputClass =
  "mt-1 block w-full px-3 py-2 text-gray-900 bg-white border border-gray-300 rounded-md shadow-sm dark:bg-trueGray-800 dark:border-trueGray-700 dark:text-gray-100 focus:outline-none focus:ring-custom1 focus:border-custom1 sm:text-sm";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = safeNext(searchParams.get("next"));
  const { user, loading, login } = useAuth();

  const [cpfCnpj, setCpfCnpj] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && user) router.replace(next);
  }, [loading, user, next, router]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);
    try {
      await login(cpfCnpj, username, password);
      router.replace(next);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível realizar o login.");
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label htmlFor="cpfCnpj" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
          CPF/CNPJ
        </label>
        <input
          id="cpfCnpj"
          name="cpfCnpj"
          inputMode="numeric"
          autoComplete="off"
          value={cpfCnpj}
          onChange={(e) => setCpfCnpj(formatCpfCnpj(e.target.value))}
          required
          className={inputClass}
        />
      </div>
      <div>
        <label htmlFor="username" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
          Usuário
        </label>
        <input
          id="username"
          name="username"
          autoComplete="username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
          className={inputClass}
        />
      </div>
      <div>
        <label htmlFor="password" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
          Senha
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          className={inputClass}
        />
      </div>

      {error && (
        <p role="alert" className="px-3 py-2 text-sm text-red-700 bg-red-50 rounded-md dark:bg-red-900/30 dark:text-red-300">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="flex justify-center w-full px-4 py-2 text-sm font-medium text-white border border-transparent rounded-md shadow-sm bg-custom1 hover:opacity-90 disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-custom1"
      >
        {isSubmitting ? "Entrando..." : "Entrar"}
      </button>
    </form>
  );
}

export default function LoginPage() {
  return (
    <div className="flex items-center justify-center min-h-screen px-6 pt-40 pb-24 bg-cover bg-[url('/img/backgroundLight.webp')] dark:bg-[url('/img/backgroundDark.webp')]">
      <div className="w-full max-w-md p-8 bg-white border shadow-2xl rounded-2xl border-zinc-100 dark:border-zinc-700 dark:bg-[#171717]">
        <p className="text-sm font-bold tracking-wider uppercase text-custom1">Acesso restrito</p>
        <h1 className="mt-2 mb-6 text-3xl font-bold text-gray-900 dark:text-white">Entrar</h1>
        <Suspense fallback={null}>
          <LoginForm />
        </Suspense>
      </div>
    </div>
  );
}
