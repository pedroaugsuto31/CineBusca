import Link from "next/link";
import type { ReactNode } from "react";
import type { TmdbConfig } from "@/lib/env";
import type { TmdbErrorCode } from "@/lib/tmdb";
import { AlertIcon, KeyIcon, SearchIcon } from "./icons";

type StatePanelProps = {
  icon: ReactNode;
  title: string;
  description: ReactNode;
  children?: ReactNode;
  headingLevel?: "h1" | "h2";
};

export function StatePanel({
  icon,
  title,
  description,
  children,
  headingLevel: Heading = "h2",
}: StatePanelProps) {
  return (
    <div className="mx-auto flex max-w-lg animate-fade-up flex-col items-center py-16 text-center">
      <div className="mb-5 grid size-14 place-items-center rounded-2xl border border-white/10 bg-surface text-accent">
        {icon}
      </div>
      <Heading className="text-2xl font-semibold tracking-tight">{title}</Heading>
      <p className="mt-3 text-muted">{description}</p>
      {children && <div className="mt-7 flex flex-wrap justify-center gap-3">{children}</div>}
    </div>
  );
}

export function EmptyState({
  title = "Nenhum título encontrado",
  description,
  resetHref,
  resetLabel = "Limpar filtros",
}: {
  title?: string;
  description: ReactNode;
  resetHref: string;
  resetLabel?: string;
}) {
  return (
    <StatePanel icon={<SearchIcon className="size-6" />} title={title} description={description}>
      <Link href={resetHref} className="btn-secondary">
        {resetLabel}
      </Link>
    </StatePanel>
  );
}

const ERROR_MESSAGES: Record<TmdbErrorCode, { title: string; description: string }> = {
  not_configured: {
    title: "TMDB não configurado",
    description: "Configure uma credencial do TMDB para carregar o catálogo.",
  },
  unauthorized: {
    title: "Credencial do TMDB recusada",
    description: "Verifique se a credencial em .env.local está correta e reinicie o servidor.",
  },
  not_found: {
    title: "Conteúdo não encontrado",
    description: "O TMDB não encontrou o conteúdo solicitado.",
  },
  rate_limited: {
    title: "Muitas requisições",
    description: "O limite de consultas ao TMDB foi atingido. Aguarde alguns instantes e tente novamente.",
  },
  timeout: {
    title: "O TMDB demorou para responder",
    description: "A consulta excedeu o tempo limite. Tente novamente em instantes.",
  },
  unavailable: {
    title: "Não foi possível carregar o catálogo",
    description: "O serviço do TMDB está indisponível no momento. Tente novamente em instantes.",
  },
  invalid_response: {
    title: "Resposta inesperada do TMDB",
    description: "Os dados recebidos não puderam ser lidos. Tente novamente mais tarde.",
  },
};

export function TmdbErrorState({ code, retryHref }: { code: TmdbErrorCode; retryHref: string }) {
  const { title, description } = ERROR_MESSAGES[code];
  return (
    <div className="container-page" role="alert">
      <StatePanel
        headingLevel="h1"
        icon={<AlertIcon className="size-6" />}
        title={title}
        description={description}
      >
        <a href={retryHref} className="btn-primary">
          Tentar novamente
        </a>
        <Link href="/" className="btn-secondary">
          Voltar ao início
        </Link>
      </StatePanel>
    </div>
  );
}

export function SetupNotice({ config }: { config: Exclude<TmdbConfig, { status: "configured" }> }) {
  const invalid = config.status === "invalid";

  return (
    <section className="container-page py-16 sm:py-24">
      <div className="mx-auto max-w-2xl animate-fade-up rounded-3xl border border-white/10 bg-surface p-7 shadow-2xl shadow-black/40 sm:p-10">
        <div className="mb-6 grid size-12 place-items-center rounded-2xl bg-accent/15 text-accent">
          <KeyIcon className="size-6" />
        </div>
        <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
          {invalid ? "Revise a credencial do TMDB" : "Conecte o TMDB para começar"}
        </h1>
        <p className="mt-3 text-muted">
          {invalid ? (
            <>
              O valor de <code className="text-fg">{config.variable}</code> não tem um formato
              válido. Copie a credencial novamente, sem espaços ou aspas extras.
            </>
          ) : (
            "Os filmes e séries vêm da API do TMDB. Configure uma credencial gratuita para carregar o catálogo."
          )}
        </p>

        <ol className="mt-8 space-y-4 text-sm leading-relaxed">
          {[
            <>
              Crie uma conta no{" "}
              <a
                className="font-medium text-accent underline-offset-4 hover:underline"
                href="https://www.themoviedb.org/signup"
                target="_blank"
                rel="noreferrer"
              >
                TMDB
              </a>
              .
            </>,
            <>
              Gere sua credencial nas{" "}
              <a
                className="font-medium text-accent underline-offset-4 hover:underline"
                href="https://www.themoviedb.org/settings/api"
                target="_blank"
                rel="noreferrer"
              >
                configurações da API
              </a>
              .
            </>,
            <>
              Copie <code className="rounded bg-elevated px-1.5 py-0.5">.env.example</code> para{" "}
              <code className="rounded bg-elevated px-1.5 py-0.5">.env.local</code> e preencha{" "}
              <code className="rounded bg-elevated px-1.5 py-0.5">TMDB_ACCESS_TOKEN</code> ou{" "}
              <code className="rounded bg-elevated px-1.5 py-0.5">TMDB_API_KEY</code>.
            </>,
            <>Reinicie o servidor da aplicação.</>,
          ].map((step, index) => (
            <li key={index} className="flex gap-3">
              <span className="grid size-6 shrink-0 place-items-center rounded-full bg-elevated text-xs font-semibold text-accent">
                {index + 1}
              </span>
              <span className="text-fg/90">{step}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
