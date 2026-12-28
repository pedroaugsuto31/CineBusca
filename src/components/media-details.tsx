import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import {
  formatDate,
  formatEpisodeCode,
  formatNumber,
  formatRating,
  formatRuntime,
  imageUrl,
  imdbTitleUrl,
  MEDIA_META,
  castHref,
  crewHref,
  pluralize,
  seasonHref,
} from "@/lib/media";
import { buildCatalogHref } from "@/lib/search-params";
import type { EpisodePreview, MediaDetails as Details, MediaSummary } from "@/lib/tmdb-types";
import { CastList } from "./cast-list";
import { CollectionSection } from "./collection-section";
import { CrewList } from "./crew-list";
import { ChevronLeftIcon, StarIcon } from "./icons";
import { PosterFallback } from "./media-card";
import { MediaRow } from "./media-row";
import { TrailerButton } from "./trailer-button";

export function MediaDetails({
  details,
  collectionParts = [],
}: {
  details: Details;
  collectionParts?: MediaSummary[];
}) {
  const meta = MEDIA_META[details.type];
  const isMovie = details.type === "movie";

  const highlights = [
    details.year,
    isMovie && details.runtime ? formatRuntime(details.runtime) : null,
  ].filter(Boolean);

  const facts: Array<{ label: string; value: ReactNode }> = (
    isMovie
      ? [
          { label: "Lançamento", value: details.releaseDate && formatDate(details.releaseDate) },
          { label: "Status", value: details.status },
          { label: "Duração", value: details.runtime && formatRuntime(details.runtime) },
          {
            label: "Título original",
            value: details.originalTitle !== details.title ? details.originalTitle : null,
          },
        ]
      : [
          { label: "Estreia", value: details.releaseDate && formatDate(details.releaseDate) },
          { label: "Status", value: details.status },
          {
            label: "Em produção",
            value: details.inProduction === null ? null : details.inProduction ? "Sim" : "Não",
          },
          { label: "Temporadas", value: details.seasonCount ? formatNumber(details.seasonCount) : null },
          { label: "Episódios", value: details.episodeCount ? formatNumber(details.episodeCount) : null },
        ]
  ).filter((fact) => Boolean(fact.value));

  return (
    <article className="animate-fade-up">
      <header className="relative isolate overflow-hidden">
        {details.backdropPath && (
          <Image
            src={imageUrl(details.backdropPath, "w1280")}
            alt=""
            fill
            preload
            sizes="100vw"
            className="-z-20 object-cover object-top opacity-50"
          />
        )}
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-ink/80 to-ink/30" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-ink/90 via-ink/40 to-transparent" />

        <div className="container-page pt-6 pb-10 sm:pt-8">
          <Link
            href={meta.basePath}
            className="inline-flex items-center gap-1 rounded-md text-sm text-muted transition-colors hover:text-fg"
          >
            <ChevronLeftIcon className="size-4" />
            {meta.plural}
          </Link>

          <div className="mt-6 grid gap-8 sm:grid-cols-[200px_1fr] md:grid-cols-[260px_1fr] md:gap-10">
            <div className="relative mx-auto aspect-[2/3] w-48 overflow-hidden rounded-2xl bg-surface shadow-2xl shadow-black/60 ring-1 ring-white/10 sm:mx-0 sm:w-full">
              {details.posterPath ? (
                <Image
                  src={imageUrl(details.posterPath, "w500")}
                  alt={`Pôster de ${details.title}`}
                  fill
                  preload
                  sizes="(min-width: 768px) 260px, 200px"
                  className="object-cover"
                />
              ) : (
                <PosterFallback title={details.title} />
              )}
            </div>

            <div className="min-w-0 self-end">
              <p className="text-sm font-medium tracking-wide text-accent uppercase">{meta.label}</p>
              <h1 className="mt-2 font-display text-4xl leading-tight font-semibold tracking-tight text-balance sm:text-5xl">
                {details.title}
              </h1>
              {details.tagline && <p className="mt-3 text-lg text-muted italic">{details.tagline}</p>}

              <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-fg/80">
                {details.rating !== null && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 font-semibold text-fg">
                    <StarIcon className="size-4 text-accent" />
                    <span className="sr-only">Nota</span>
                    {formatRating(details.rating)}
                    <span className="font-normal text-muted">
                      ({formatNumber(details.voteCount)} votos)
                    </span>
                  </span>
                )}
                {highlights.map((highlight) => (
                  <span key={highlight}>{highlight}</span>
                ))}
              </div>

              {details.genres.length > 0 && (
                <ul className="mt-5 flex flex-wrap gap-2" aria-label="Gêneros">
                  {details.genres.map((genre) => (
                    <li key={genre.id}>
                      <Link
                        href={buildCatalogHref(meta.basePath, { genre: genre.id })}
                        className="inline-block rounded-full border border-white/15 px-3 py-1 text-xs font-medium text-fg/85 transition-colors hover:border-accent hover:text-accent"
                      >
                        {genre.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}

              <h2 className="mt-7 text-sm font-semibold tracking-wide text-muted uppercase">Sinopse</h2>
              <p className="mt-2 max-w-3xl leading-relaxed text-fg/90">
                {details.overview || "Sinopse indisponível em português."}
              </p>

              {(details.trailer || details.imdbId || (isMovie && details.homepage)) && (
                <div className="mt-7 flex flex-wrap gap-3">
                  {details.trailer && <TrailerButton trailer={details.trailer} />}
                  {details.imdbId && (
                    <a
                      href={imdbTitleUrl(details.imdbId)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-secondary"
                    >
                      Ver no IMDb
                    </a>
                  )}
                  {isMovie && details.homepage && (
                    <a
                      href={details.homepage}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-secondary"
                    >
                      Site oficial
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="container-page space-y-12 pt-4">
        {facts.length > 0 && (
          <dl className="grid grid-cols-2 gap-x-6 gap-y-5 rounded-2xl border border-white/5 bg-surface p-5 sm:grid-cols-[repeat(auto-fit,minmax(10rem,1fr))] sm:p-6">
            {facts.map((fact) => (
              <div key={fact.label}>
                <dt className="text-xs font-medium tracking-wide text-muted uppercase">{fact.label}</dt>
                <dd className="mt-1.5 text-sm font-medium">{fact.value}</dd>
              </div>
            ))}
          </dl>
        )}

        {!isMovie && (details.lastEpisode || details.nextEpisode) && (
          <section aria-labelledby="episodes-heading">
            <h2 id="episodes-heading" className="mb-4 text-xl font-semibold tracking-tight sm:text-2xl">
              Episódios
            </h2>
            <ul className="grid gap-3 sm:grid-cols-2">
              {details.lastEpisode && (
                <EpisodeFact seriesId={details.id} label="Último episódio" episode={details.lastEpisode} />
              )}
              {details.nextEpisode && (
                <EpisodeFact seriesId={details.id} label="Próximo episódio" episode={details.nextEpisode} />
              )}
            </ul>
          </section>
        )}

        <CastList cast={details.cast} seeAllHref={castHref(details)} />

        <CrewList crew={details.crew} totalCount={details.allCrew.length} seeAllHref={crewHref(details)} />

        {isMovie && details.collection && (
          <CollectionSection collection={details.collection} parts={collectionParts} />
        )}

        {details.seasons.length > 0 && (
          <section aria-labelledby="seasons-heading">
            <h2 id="seasons-heading" className="mb-4 text-xl font-semibold tracking-tight sm:text-2xl">
              Temporadas
            </h2>
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {details.seasons.map((season) => (
                <li key={season.id}>
                  <Link
                    href={seasonHref(details.id, season.number)}
                    className="flex items-center gap-4 rounded-2xl border border-white/5 bg-surface p-3 transition-colors hover:border-accent/40"
                  >
                    <div className="relative aspect-[2/3] w-14 shrink-0 overflow-hidden rounded-lg bg-elevated">
                      {season.posterPath && (
                        <Image
                          src={imageUrl(season.posterPath, "w185")}
                          alt=""
                          fill
                          sizes="56px"
                          className="object-cover"
                        />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-medium">{season.name}</p>
                      <p className="mt-1 text-sm text-muted">
                        {[season.year, pluralize(season.episodeCount, "episódio", "episódios")]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <MediaRow id="recommendations-heading" title="Recomendações" items={details.recommendations} />
      </div>
    </article>
  );
}

function EpisodeFact({
  seriesId,
  label,
  episode,
}: {
  seriesId: number;
  label: string;
  episode: EpisodePreview;
}) {
  return (
    <li>
      <Link
        href={seasonHref(seriesId, episode.seasonNumber)}
        className="block rounded-2xl border border-white/5 bg-surface p-4 transition-colors hover:border-accent/40"
      >
        <p className="text-xs font-medium tracking-wide text-muted uppercase">{label}</p>
        <p className="mt-2 font-medium">
          {formatEpisodeCode(episode.seasonNumber, episode.episodeNumber)} · {episode.name}
        </p>
        {episode.airDate && <p className="mt-1 text-sm text-muted">{formatDate(episode.airDate)}</p>}
      </Link>
    </li>
  );
}
