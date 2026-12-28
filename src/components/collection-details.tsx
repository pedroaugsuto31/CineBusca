import Image from "next/image";
import Link from "next/link";
import { imageUrl, pluralize } from "@/lib/media";
import type { MovieCollection } from "@/lib/tmdb-types";
import { ChevronLeftIcon } from "./icons";
import { PosterFallback } from "./media-card";
import { MediaGrid } from "./media-grid";
import { EmptyState } from "./states";

export function CollectionDetails({ collection }: { collection: MovieCollection }) {
  return (
    <article className="animate-fade-up">
      <header className="relative isolate overflow-hidden">
        {collection.backdropPath && (
          <Image
            src={imageUrl(collection.backdropPath, "w1280")}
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
            href="/filmes"
            className="inline-flex items-center gap-1 rounded-md text-sm text-muted transition-colors hover:text-fg"
          >
            <ChevronLeftIcon className="size-4" />
            Filmes
          </Link>

          <div className="mt-6 grid gap-8 sm:grid-cols-[200px_1fr] md:grid-cols-[260px_1fr] md:gap-10">
            <div className="relative mx-auto aspect-[2/3] w-48 overflow-hidden rounded-2xl bg-surface shadow-2xl shadow-black/60 ring-1 ring-white/10 sm:mx-0 sm:w-full">
              {collection.posterPath ? (
                <Image
                  src={imageUrl(collection.posterPath, "w500")}
                  alt={`Pôster de ${collection.name}`}
                  fill
                  preload
                  sizes="(min-width: 768px) 260px, 200px"
                  className="object-cover"
                />
              ) : (
                <PosterFallback title={collection.name} />
              )}
            </div>

            <div className="min-w-0 self-end">
              <p className="text-sm font-medium tracking-wide text-accent uppercase">Coleção</p>
              <h1 className="mt-2 font-display text-4xl leading-tight font-semibold tracking-tight text-balance sm:text-5xl">
                {collection.name}
              </h1>
              <p className="mt-5 text-sm text-fg/80">
                {pluralize(collection.parts.length, "filme", "filmes")}
              </p>
              <h2 className="mt-7 text-sm font-semibold tracking-wide text-muted uppercase">Sinopse</h2>
              <p className="mt-2 max-w-3xl leading-relaxed text-fg/90">
                {collection.overview || "Sinopse indisponível em português."}
              </p>
            </div>
          </div>
        </div>
      </header>

      <div className="container-page pt-4">
        {collection.parts.length > 0 ? (
          <section aria-labelledby="collection-movies-heading">
            <h2 id="collection-movies-heading" className="mb-4 text-xl font-semibold tracking-tight sm:text-2xl">
              Filmes
            </h2>
            <MediaGrid items={collection.parts} />
          </section>
        ) : (
          <EmptyState
            title="Nenhum filme nesta coleção"
            description="O TMDB não listou títulos disponíveis para esta coleção."
            resetHref="/filmes"
            resetLabel="Ver filmes"
          />
        )}
      </div>
    </article>
  );
}
