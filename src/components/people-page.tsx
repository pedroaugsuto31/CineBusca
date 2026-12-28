import Link from "next/link";
import { loadTmdb } from "@/lib/load";
import { pluralize } from "@/lib/media";
import { buildPeopleHref, parsePage, parseQuery, type RawSearchParams } from "@/lib/search-params";
import { getPeople } from "@/lib/tmdb";
import { CloseIcon } from "./icons";
import { Pagination } from "./pagination";
import { PersonGrid } from "./person-grid";
import { SearchForm } from "./search-form";
import { EmptyState, SetupNotice, TmdbErrorState } from "./states";

export async function PeoplePage({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  const params = await searchParams;
  const query = parseQuery(params);
  const page = parsePage(params);
  const hrefFor = (target: number) => buildPeopleHref(query, target);

  const result = await loadTmdb(() => getPeople(query, page));
  if (result.status === "setup") return <SetupNotice config={result.config} />;
  if (result.status === "error") {
    return <TmdbErrorState code={result.code} retryHref={hrefFor(page)} />;
  }

  const { items, totalPages, totalResults } = result.data;

  return (
    <div className="container-page pt-10 sm:pt-14">
      <header className="max-w-2xl">
        <h1 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">Pessoas</h1>
        <p className="mt-3 text-muted">Busque atores, diretores e outras pessoas pelo nome.</p>
      </header>

      <div className="mt-8 rounded-2xl border border-white/5 bg-surface/50 p-4">
        <SearchForm
          id="people-search"
          action="/pessoas"
          defaultValue={query}
          label="Buscar pessoas"
          placeholder="Buscar pessoas"
        />
      </div>

      <div className="mt-4 mb-6 flex flex-wrap items-end justify-between gap-4">
        <p className="text-sm text-muted" role="status">
          {query ? (
            <>
              {pluralize(totalResults, "resultado", "resultados")} para{" "}
              <span className="font-medium text-fg">“{query}”</span>
            </>
          ) : (
            pluralize(totalResults, "pessoa", "pessoas")
          )}
        </p>
        {query && (
          <Link href="/pessoas" className="btn-secondary">
            <CloseIcon className="size-4" />
            Limpar busca
          </Link>
        )}
      </div>

      {items.length > 0 ? (
        <>
          <h2 className="sr-only">Resultados</h2>
          <PersonGrid people={items} />
          <Pagination page={page} totalPages={totalPages} hrefFor={hrefFor} />
        </>
      ) : (
        <EmptyState
          title="Nenhuma pessoa encontrada"
          description={query ? "Tente outro nome ou verifique a ortografia." : "Não há pessoas para exibir agora."}
          resetHref="/pessoas"
          resetLabel={query ? "Limpar busca" : "Voltar"}
        />
      )}
    </div>
  );
}
