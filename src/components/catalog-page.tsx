import { loadTmdb } from "@/lib/load";
import { MEDIA_META, pluralize } from "@/lib/media";
import {
  adultFilterLabel,
  buildCatalogHref,
  listCatalogYears,
  maxCatalogYear,
  parseCatalogFilters,
  type RawSearchParams,
} from "@/lib/search-params";
import { getCatalog, getGenres } from "@/lib/tmdb";
import type { MediaType } from "@/lib/tmdb-types";
import { CatalogAppliedFilters } from "./catalog-applied-filters";
import { CatalogFilterControls } from "./catalog-filters";
import { MediaGrid } from "./media-grid";
import { Pagination } from "./pagination";
import { SearchForm } from "./search-form";
import { EmptyState, SetupNotice, TmdbErrorState } from "./states";

type CatalogPageProps = {
  type: MediaType;
  searchParams: Promise<RawSearchParams>;
};

export async function CatalogPage({ type, searchParams }: CatalogPageProps) {
  const meta = MEDIA_META[type];
  const requested = parseCatalogFilters(await searchParams, type);

  const result = await loadTmdb(async () => {
    const [genres, initial] = await Promise.all([getGenres(type), getCatalog(type, requested)]);
    const genre = genres.find((item) => item.id === requested.genre);
    if (requested.genre && !genre) {
      const filters = { ...requested, genre: null };
      return { genres, genre, filters, catalog: await getCatalog(type, filters) };
    }
    return { genres, genre, filters: requested, catalog: initial };
  });

  if (result.status === "setup") return <SetupNotice config={result.config} />;
  if (result.status === "error") {
    return <TmdbErrorState code={result.code} retryHref={buildCatalogHref(meta.basePath, requested)} />;
  }

  const { genres, genre, filters, catalog } = result.data;
  const selectedAdult = adultFilterLabel(filters.adult);
  const years = listCatalogYears(maxCatalogYear(new Date()));
  const noun = meta.plural.toLowerCase();

  return (
    <div className="container-page pt-10 sm:pt-14">
      <header className="max-w-2xl">
        <h1 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">{meta.plural}</h1>
        <p className="mt-3 text-muted">{meta.description}</p>
      </header>

      <div className="mt-8 grid gap-4 rounded-2xl border border-white/5 bg-surface/50 p-4">
        <SearchForm
          id={`${type}-search`}
          action={meta.basePath}
          defaultValue={filters.query}
          label={`Buscar ${noun}`}
          placeholder={`Buscar ${noun}`}
          hiddenFields={filters.adult !== "hide" ? { adult: filters.adult } : undefined}
        />
        <CatalogFilterControls
          type={type}
          basePath={meta.basePath}
          filters={filters}
          genres={genres}
          years={years}
        />
      </div>

      <CatalogAppliedFilters type={type} basePath={meta.basePath} filters={filters} genre={genre} />

      <div className="mt-4 mb-6">
        <p className="text-sm text-muted" role="status">
          {filters.query ? (
            <>
              {pluralize(catalog.totalResults, "resultado", "resultados")} para{" "}
              <span className="font-medium text-fg">“{filters.query}”</span>
              {selectedAdult && (
                <>
                  {" "}
                  · <span className="font-medium text-fg">{selectedAdult}</span>
                </>
              )}
              . Gênero, status, datas, classificação e ordenação ficam disponíveis sem busca.
            </>
          ) : (
            pluralize(catalog.totalResults, "título", "títulos")
          )}
        </p>
      </div>

      {catalog.items.length > 0 ? (
        <>
          <h2 className="sr-only">Resultados</h2>
          <MediaGrid items={catalog.items} />
          <Pagination
            page={filters.page}
            totalPages={catalog.totalPages}
            hrefFor={(page) => buildCatalogHref(meta.basePath, { ...filters, page })}
          />
        </>
      ) : (
        <EmptyState
          description={
            filters.query
              ? "Tente outro título ou verifique a ortografia."
              : "Nenhum título corresponde a estes filtros."
          }
          resetHref={meta.basePath}
        />
      )}
    </div>
  );
}
