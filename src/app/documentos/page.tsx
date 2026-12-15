import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { documentos } from "@/data/documentos";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/session";

export const metadata: Metadata = {
  title: "Documentos | ArtSystem",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

function formatDate(value: string): string {
  const [year, month, day] = value.split("-");
  return day && month && year ? `${day}/${month}/${year}` : value;
}

export default async function DocumentosPage() {
  const cookieStore = await cookies();
  const session = await verifySessionToken(cookieStore.get(SESSION_COOKIE)?.value);
  if (!session) redirect("/login?next=/documentos");

  const lista = [...documentos].sort((a, b) => b.data.localeCompare(a.data));

  return (
    <div className="min-h-screen px-6 pt-40 pb-24 lg:pt-52 bg-cover bg-[url('/img/backgroundLight.webp')] dark:bg-[url('/img/backgroundDark.webp')]">
      <div className="max-w-5xl mx-auto">
        <p className="text-sm font-bold tracking-wider uppercase text-custom1">Área restrita</p>
        <h1 className="mt-2 text-3xl font-bold text-gray-900 lg:text-4xl dark:text-white">Documentos</h1>
        <p className="mt-3 text-gray-600 dark:text-gray-400">
          Olá, <strong>{session.user}</strong>. Aqui estão os artigos e documentos disponíveis para você.
        </p>

        {lista.length === 0 ? (
          <div className="p-10 mt-10 text-center bg-white border rounded-2xl border-zinc-100 dark:border-zinc-700 dark:bg-[#171717]">
            <p className="text-gray-600 dark:text-gray-400">Nenhum documento disponível no momento.</p>
          </div>
        ) : (
          <ul className="grid gap-4 mt-10 md:grid-cols-2">
            {lista.map((doc) => (
              <li key={doc.id}>
                <a
                  href={`/documentos/arquivo/${encodeURIComponent(doc.arquivo)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block h-full p-6 transition bg-white border shadow-sm rounded-2xl border-zinc-100 hover:border-custom1 hover:shadow-lg dark:border-zinc-700 dark:bg-[#171717] dark:hover:border-custom1"
                >
                  <div className="flex items-center justify-between gap-3 text-xs">
                    <span className="px-2 py-1 font-semibold rounded-full text-custom1 bg-custom1/10">
                      {doc.categoria}
                    </span>
                    <span className="text-gray-500 dark:text-gray-400">{formatDate(doc.data)}</span>
                  </div>
                  <h2 className="mt-4 text-lg font-bold text-gray-900 dark:text-white">{doc.titulo}</h2>
                  <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">{doc.descricao}</p>
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
