import Link from "next/link";
import type { MediaSummary } from "@/lib/tmdb-types";
import { ArrowRightIcon } from "./icons";
import { MediaCard } from "./media-card";

type MediaRowProps = {
  id: string;
  title: string;
  items: MediaSummary[];
  href?: string;
};

export function MediaRow({ id, title, items, href }: MediaRowProps) {
  if (items.length === 0) return null;

  return (
    <section aria-labelledby={id}>
      <div className="mb-3 flex items-end justify-between gap-4">
        <h2 id={id} className="text-xl font-semibold tracking-tight sm:text-2xl">
          {title}
        </h2>
        {href && (
          <Link
            href={href}
            className="group inline-flex shrink-0 items-center gap-1.5 rounded-md text-sm font-medium text-muted transition-colors hover:text-accent"
          >
            Ver todos
            <span className="sr-only">: {title}</span>
            <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        )}
      </div>
      <ul className="scroll-row -mx-1 px-1">
        {items.slice(0, 14).map((item) => (
          <li key={`${item.type}-${item.id}`} className="w-36 sm:w-44">
            <MediaCard item={item} sizes="176px" />
          </li>
        ))}
      </ul>
    </section>
  );
}
