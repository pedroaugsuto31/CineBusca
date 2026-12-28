import Image from "next/image";
import Link from "next/link";
import { formatRating, imageUrl, MEDIA_META, mediaHref } from "@/lib/media";
import type { MediaSummary } from "@/lib/tmdb-types";
import { FilmIcon, StarIcon } from "./icons";

export function RatingBadge({ rating }: { rating: number }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-ink/80 px-2 py-1 text-xs font-semibold text-fg backdrop-blur-md">
      <StarIcon className="size-3 text-accent" />
      <span className="sr-only">Nota</span>
      {formatRating(rating)}
    </span>
  );
}

export function PosterFallback({ title }: { title: string }) {
  return (
    <div
      aria-hidden="true"
      className="flex size-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-elevated to-surface p-4 text-center"
    >
      <FilmIcon className="size-8 text-muted/60" />
      <span className="line-clamp-3 text-xs text-muted">{title}</span>
    </div>
  );
}

type MediaCardProps = {
  item: MediaSummary;
  showType?: boolean;
  sizes?: string;
  eager?: boolean;
};

export function MediaCard({
  item,
  showType = false,
  eager = false,
  sizes = "(min-width: 1280px) 230px, (min-width: 768px) 22vw, 45vw",
}: MediaCardProps) {
  const meta = [showType ? MEDIA_META[item.type].label : null, item.year].filter(Boolean);

  return (
    <Link href={mediaHref(item)} className="group block rounded-xl">
      <div className="relative aspect-[2/3] overflow-hidden rounded-xl bg-surface ring-1 ring-white/5 transition duration-300 group-hover:-translate-y-1 group-hover:shadow-xl group-hover:shadow-black/50 group-hover:ring-accent/50">
        {item.posterPath ? (
          <Image
            src={imageUrl(item.posterPath, "w500")}
            alt=""
            fill
            sizes={sizes}
            loading={eager ? "eager" : "lazy"}
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <PosterFallback title={item.title} />
        )}
        {item.adult && (
          <span className="absolute top-2 left-2 rounded-full bg-danger px-2 py-1 text-[0.65rem] font-semibold tracking-wide text-ink uppercase">
            18+
          </span>
        )}
        {item.rating !== null && (
          <div className="absolute top-2 right-2">
            <RatingBadge rating={item.rating} />
          </div>
        )}
      </div>
      <h3 className="mt-3 line-clamp-2 text-sm leading-snug font-medium text-fg transition-colors group-hover:text-accent">
        {item.title}
      </h3>
      {meta.length > 0 && <p className="mt-1 text-xs text-muted">{meta.join(" · ")}</p>}
    </Link>
  );
}
