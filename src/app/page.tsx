import Image from "next/image";
import Link from "next/link";
import { AdultFilterSelect } from "@/components/adult-filter";
import { ArrowRightIcon, CloseIcon } from "@/components/icons";
import { RatingBadge } from "@/components/media-card";
import { MediaGrid } from "@/components/media-grid";
import { MediaRow } from "@/components/media-row";
import { Pagination } from "@/components/pagination";
import { SearchForm } from "@/components/search-form";
import { EmptyState, SetupNotice, TmdbErrorState } from "@/components/states";
import { loadTmdb } from "@/lib/load";
import { imageUrl, MEDIA_META, mediaHref, pluralize } from "@/lib/media";
import {
  adultFilterLabel,
  buildCatalogHref,
  parseAdultFilter,
  parsePage,
  parseQuery,
  type AdultFilter,
} from "@/lib/search-params";
import { getCollection, searchAll } from "@/lib/tmdb";

function HomeSearch({ query = "", adult = "hide" }: { query?: string; adult?: AdultFilter }) {
  return (
    <SearchForm
      id="home-search"
      action="/"
      size="large"
      defaultValue={query}
      label="Buscar filmes e séries"
      placeholder="Filme ou série"
      hiddenFields={adult !== "hide" ? { adult } : undefined}
    />
  );
}

async function SearchResults({
  query,
  page,
  adult,
}: {
  query: string;
  page: number;
  adult: AdultFilter;
}) {
  const result = await loadTmdb(() => searchAll(query, page, adult));
  const hrefFor = (target: number) => buildCatalogHref("/", { query, adult, page: target });
  const selectedAdult = adultFilterLabel(adult);

  if (result.status === "setup") return <SetupNotice config={result.config} />;
  if (result.status === "error") return <TmdbErrorState code={result.code} retryHref={hrefFor(page)} />;

  const { items, totalPages, totalResults } = result.data;

  return (
    <div className="container-page pt-10">
      <div className="mx-auto grid max-w-2xl gap-3">
        <HomeSearch query={query} adult={adult} />
        <AdultFilterSelect id="home-adult-filter" value={adult} query={query} />
      </div>
      <div className="mt-10 mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight break-words">
            Resultados para “{query}”
          </h1>
          <p className="mt-2 text-sm text-muted" role="status">
            {pluralize(totalResults, "resultado encontrado", "resultados encontrados")}
            {selectedAdult && (
              <>
                {" "}
                · <span className="font-medium text-fg">{selectedAdult}</span>
              </>
            )}
          </p>
        </div>
        <Link href="/" className="btn-secondary">
          <CloseIcon className="size-4" />
          Limpar busca
        </Link>
      </div>
      {items.length > 0 ? (
        <>
          <MediaGrid items={items} showType />
          <Pagination page={page} totalPages={totalPages} hrefFor={hrefFor} />
        </>
      ) : (
        <EmptyState
          description="Tente outro título ou verifique a ortografia."
          resetHref="/"
          resetLabel="Voltar ao início"
        />
      )}
    </div>
  );
}

async function HomeContent() {
  const result = await loadTmdb(() =>
    Promise.all([
      getCollection("movie", "trending"),
      getCollection("tv", "trending"),
      getCollection("movie", "popular"),
      getCollection("tv", "popular"),
      getCollection("movie", "top_rated"),
      getCollection("tv", "top_rated"),
    ]),
  );

  if (result.status === "setup") return <SetupNotice config={result.config} />;
  if (result.status === "error") return <TmdbErrorState code={result.code} retryHref="/" />;

  const [trendingMovies, trendingTv, popularMovies, popularTv, topMovies, topTv] = result.data;
  const featured = [...trendingMovies.items, ...trendingTv.items].find(
    (item) => item.backdropPath && item.overview,
  );

  return (
    <>
      <section className="relative isolate overflow-hidden">
        {featured?.backdropPath && (
          <Image
            src={imageUrl(featured.backdropPath, "w1280")}
            alt=""
            fill
            preload
            sizes="100vw"
            className="-z-20 object-cover object-top"
          />
        )}
        <div className="absolute inset-0 -z-10 bg-ink/70 md:bg-transparent md:bg-gradient-to-r md:from-ink md:via-ink/85 md:to-ink/20" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-ink/30 to-transparent" />

        <div className="container-page flex min-h-[34rem] animate-fade-up flex-col justify-end pt-24 pb-12 sm:min-h-[38rem]">
          <div className="max-w-2xl">
            {featured ? (
              <>
                <div className="flex flex-wrap items-center gap-3 text-sm text-fg/80">
                  <span className="font-medium tracking-wide text-accent uppercase">
                    {MEDIA_META[featured.type].label} em alta
                  </span>
                  {featured.year && <span>{featured.year}</span>}
                  {featured.rating !== null && <RatingBadge rating={featured.rating} />}
                </div>
                <h1 className="mt-4 font-display text-4xl leading-[1.08] font-semibold tracking-tight text-balance sm:text-6xl">
                  {featured.title}
                </h1>
                <p className="mt-5 line-clamp-3 max-w-xl leading-relaxed text-fg/80">
                  {featured.overview}
                </p>
                <div className="mt-7 flex flex-wrap gap-3">
                  <Link href={mediaHref(featured)} className="btn-primary">
                    Ver detalhes
                    <ArrowRightIcon className="size-4" />
                  </Link>
                  <Link href="/filmes" className="btn-secondary">
                    Explorar filmes
                  </Link>
                  <Link href="/series" className="btn-secondary">
                    Explorar séries
                  </Link>
                </div>
              </>
            ) : (
              <h1 className="font-display text-4xl font-semibold tracking-tight sm:text-6xl">
                Encontre o que assistir
              </h1>
            )}
            <div className="mt-10">
              <HomeSearch />
            </div>
          </div>
        </div>
      </section>

      <div className="container-page mt-6 space-y-10">
        <MediaRow id="trending-movies" title="Filmes em alta" items={trendingMovies.items} href="/filmes" />
        <MediaRow id="trending-tv" title="Séries em alta" items={trendingTv.items} href="/series" />
        <MediaRow id="popular-movies" title="Filmes populares" items={popularMovies.items} href="/filmes" />
        <MediaRow id="popular-tv" title="Séries populares" items={popularTv.items} href="/series" />
        <MediaRow
          id="top-movies"
          title="Filmes mais bem avaliados"
          items={topMovies.items}
          href="/filmes?sort=rating"
        />
        <MediaRow
          id="top-tv"
          title="Séries mais bem avaliadas"
          items={topTv.items}
          href="/series?sort=rating"
        />
      </div>
    </>
  );
}

export default async function HomePage({ searchParams }: PageProps<"/">) {
  const params = await searchParams;
  const query = parseQuery(params);
  if (query) {
    return <SearchResults query={query} page={parsePage(params)} adult={parseAdultFilter(params)} />;
  }
  return <HomeContent />;
}
