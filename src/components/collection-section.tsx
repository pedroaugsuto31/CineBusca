import Image from "next/image";
import Link from "next/link";
import { collectionHref, imageUrl } from "@/lib/media";
import type { MediaSummary, MovieCollectionRef } from "@/lib/tmdb-types";
import { PosterFallback } from "./media-card";
import { MediaRow } from "./media-row";

export function CollectionSection({
  collection,
  parts,
}: {
  collection: MovieCollectionRef;
  parts: MediaSummary[];
}) {
  const artPath = collection.backdropPath ?? collection.posterPath;

  return (
    <section aria-labelledby="collection-heading" className="space-y-6">
      <h2 id="collection-heading" className="text-xl font-semibold tracking-tight sm:text-2xl">
        Coleção
      </h2>
      <Link
        href={collectionHref(collection.id)}
        className="group relative isolate block overflow-hidden rounded-2xl border border-white/5 bg-surface"
      >
        <div className="relative min-h-44 sm:min-h-52">
          {artPath && (
            <Image
              src={imageUrl(artPath, collection.backdropPath ? "w1280" : "w500")}
              alt=""
              fill
              sizes="(min-width: 1280px) 80rem, 100vw"
              className="-z-20 object-cover object-top opacity-60 transition duration-300 group-hover:opacity-75"
            />
          )}
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-ink via-ink/80 to-ink/30" />
          <div className="flex min-h-44 items-end gap-4 p-5 sm:min-h-52 sm:p-6">
            <div className="relative hidden aspect-[2/3] w-20 shrink-0 overflow-hidden rounded-xl bg-elevated ring-1 ring-white/10 sm:block">
              {collection.posterPath ? (
                <Image
                  src={imageUrl(collection.posterPath, "w185")}
                  alt=""
                  fill
                  sizes="80px"
                  className="object-cover"
                />
              ) : (
                <PosterFallback title={collection.name} />
              )}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium tracking-wide text-accent uppercase">Coleção</p>
              <p className="mt-1 font-display text-2xl font-semibold tracking-tight sm:text-3xl">
                {collection.name}
              </p>
              <p className="mt-2 text-sm text-muted transition-colors group-hover:text-accent">
                Ver coleção
              </p>
            </div>
          </div>
        </div>
      </Link>
      <MediaRow
        id="collection-movies-heading"
        title="Filmes da coleção"
        items={parts}
        href={collectionHref(collection.id)}
      />
    </section>
  );
}
