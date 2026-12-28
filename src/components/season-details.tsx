import Image from "next/image";
import Link from "next/link";
import {
  formatDate,
  formatEpisodeCode,
  formatNumber,
  formatRating,
  formatRuntime,
  imageUrl,
  mediaHref,
  seasonCastHref,
  seasonHref,
} from "@/lib/media";
import type { Season, SeasonDetails as Details, SeasonEpisode } from "@/lib/tmdb-types";
import { CastList } from "./cast-list";
import { CreditLinks } from "./credit-links";
import { ChevronLeftIcon, ChevronRightIcon, FilmIcon, StarIcon } from "./icons";
import { PosterFallback } from "./media-card";

export function SeasonDetails({
  details,
  seriesTitle,
  seasons,
}: {
  details: Details;
  seriesTitle: string;
  seasons: Season[];
}) {
  const orderedSeasons = seasons.toSorted((a, b) => a.number - b.number);
  const currentIndex = orderedSeasons.findIndex((season) => season.number === details.number);
  const previousSeason = currentIndex > 0 ? orderedSeasons[currentIndex - 1] : undefined;
  const nextSeason =
    currentIndex >= 0 && currentIndex < orderedSeasons.length - 1
      ? orderedSeasons[currentIndex + 1]
      : undefined;
  const lastEpisodeDate = details.episodes.at(-1)?.airDate ?? null;
  const totalRuntime = details.episodes.reduce((sum, episode) => sum + (episode.runtime ?? 0), 0);
  const facts = [
    { label: "Estreia", value: details.airDate && formatDate(details.airDate) },
    { label: "Último episódio", value: lastEpisodeDate && formatDate(lastEpisodeDate) },
    { label: "Episódios", value: details.episodeCount ? formatNumber(details.episodeCount) : null },
    { label: "Duração", value: totalRuntime > 0 ? formatRuntime(totalRuntime) : null },
  ].filter((fact): fact is { label: string; value: string } => Boolean(fact.value));

  return (
    <article className="animate-fade-up">
      <header className="container-page pt-6 pb-8 sm:pt-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href={mediaHref({ type: "tv", id: details.seriesId })}
            className="inline-flex items-center gap-1 rounded-md text-sm text-muted transition-colors hover:text-fg"
          >
            <ChevronLeftIcon className="size-4" />
            {seriesTitle}
          </Link>

          {(previousSeason || nextSeason) && (
            <nav aria-label="Temporadas" className="ml-auto flex flex-wrap justify-end gap-3">
              {previousSeason && (
                <Link
                  href={seasonHref(details.seriesId, previousSeason.number)}
                  rel="prev"
                  className="inline-flex items-center gap-1 rounded-md text-sm text-muted transition-colors hover:text-fg"
                >
                  <ChevronLeftIcon className="size-4" />
                  Temporada anterior
                </Link>
              )}
              {nextSeason && (
                <Link
                  href={seasonHref(details.seriesId, nextSeason.number)}
                  rel="next"
                  className="inline-flex items-center gap-1 rounded-md text-sm text-muted transition-colors hover:text-fg"
                >
                  Próxima temporada
                  <ChevronRightIcon className="size-4" />
                </Link>
              )}
            </nav>
          )}
        </div>

        <div className="mt-6 grid gap-8 sm:grid-cols-[200px_1fr] md:grid-cols-[260px_1fr] md:gap-10">
          <div className="relative mx-auto aspect-[2/3] w-48 overflow-hidden rounded-2xl bg-surface shadow-2xl shadow-black/60 ring-1 ring-white/10 sm:mx-0 sm:w-full">
            {details.posterPath ? (
              <Image
                src={imageUrl(details.posterPath, "w500")}
                alt={`Pôster de ${details.name}`}
                fill
                preload
                sizes="(min-width: 768px) 260px, 200px"
                className="object-cover"
              />
            ) : (
              <PosterFallback title={details.name} />
            )}
          </div>

          <div className="min-w-0 self-end">
            <p className="text-sm font-medium tracking-wide text-accent uppercase">Temporada</p>
            <h1 className="mt-2 font-display text-4xl leading-tight font-semibold tracking-tight text-balance sm:text-5xl">
              {details.name}
            </h1>
            <p className="mt-3 text-lg text-muted">{seriesTitle}</p>

            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-fg/80">
              {details.rating !== null && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 font-semibold text-fg">
                  <StarIcon className="size-4 text-accent" />
                  <span className="sr-only">Nota</span>
                  {formatRating(details.rating)}
                  <span className="font-normal text-muted">({formatNumber(details.voteCount)} votos)</span>
                </span>
              )}
              {details.year && <span>{details.year}</span>}
            </div>

            <h2 className="mt-7 text-sm font-semibold tracking-wide text-muted uppercase">Sinopse</h2>
            <p className="mt-2 max-w-3xl leading-relaxed text-fg/90">
              {details.overview || "Sinopse indisponível em português."}
            </p>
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

        <CastList
          cast={details.cast}
          label="Elenco da temporada"
          seeAllHref={seasonCastHref(details.seriesId, details.number)}
        />

        {details.episodes.length > 0 && (
          <section aria-labelledby="season-episodes-heading">
            <h2 id="season-episodes-heading" className="mb-4 text-xl font-semibold tracking-tight sm:text-2xl">
              Episódios
            </h2>
            <ul className="space-y-4">
              {details.episodes.map((episode) => (
                <EpisodeCard
                  key={episode.id}
                  seasonNumber={details.number}
                  episode={episode}
                />
              ))}
            </ul>
          </section>
        )}
      </div>
    </article>
  );
}

function EpisodeCard({ seasonNumber, episode }: { seasonNumber: number; episode: SeasonEpisode }) {
  return (
    <li className="overflow-hidden rounded-2xl border border-white/5 bg-surface">
      <div className="grid gap-4 p-4 sm:grid-cols-[220px_1fr] sm:p-5">
        <div className="relative aspect-video overflow-hidden rounded-xl bg-elevated">
          {episode.stillPath ? (
            <Image
              src={imageUrl(episode.stillPath, "w300")}
              alt=""
              fill
              sizes="(min-width: 640px) 220px, 100vw"
              className="object-cover"
            />
          ) : (
            <div className="grid size-full place-items-center text-muted/50">
              <FilmIcon className="size-8" />
            </div>
          )}
        </div>
        <div className="min-w-0">
          <p className="text-xs font-medium tracking-wide text-muted uppercase">
            {formatEpisodeCode(seasonNumber, episode.episodeNumber)}
          </p>
          <h3 className="mt-1 text-lg font-semibold tracking-tight">{episode.name}</h3>
          <p className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-sm text-muted">
            {episode.airDate && <span>{formatDate(episode.airDate)}</span>}
            {episode.runtime && <span>{formatRuntime(episode.runtime)}</span>}
            {episode.rating !== null && <span>Nota {formatRating(episode.rating)}</span>}
          </p>
          <p className="mt-3 leading-relaxed text-fg/90">
            {episode.overview || "Sinopse indisponível em português."}
          </p>
          {(episode.directors.length > 0 || episode.writers.length > 0) && (
            <dl className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
              {episode.directors.length > 0 && (
                <div>
                  <dt className="text-xs font-medium tracking-wide text-muted uppercase">Direção</dt>
                  <dd className="mt-1 font-medium">
                    <CreditLinks people={episode.directors} />
                  </dd>
                </div>
              )}
              {episode.writers.length > 0 && (
                <div>
                  <dt className="text-xs font-medium tracking-wide text-muted uppercase">Roteiro</dt>
                  <dd className="mt-1 font-medium">
                    <CreditLinks people={episode.writers} />
                  </dd>
                </div>
              )}
            </dl>
          )}
        </div>
      </div>
    </li>
  );
}
