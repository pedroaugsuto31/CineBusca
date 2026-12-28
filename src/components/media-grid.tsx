import type { MediaSummary } from "@/lib/tmdb-types";
import { MediaCard } from "./media-card";

export const GRID_CLASS =
  "grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5";

export function MediaGrid({ items, showType }: { items: MediaSummary[]; showType?: boolean }) {
  return (
    <ul className={`${GRID_CLASS} animate-fade-up`}>
      {items.map((item, index) => (
        <li key={`${item.type}-${item.id}`}>
          <MediaCard item={item} showType={showType} eager={index < 5} />
        </li>
      ))}
    </ul>
  );
}

export function MediaGridSkeleton({ count = 10 }: { count?: number }) {
  return (
    <div className={GRID_CLASS} aria-hidden="true">
      {Array.from({ length: count }, (_, index) => (
        <div key={index}>
          <div className="skeleton aspect-[2/3]" />
          <div className="skeleton mt-3 h-4 w-4/5" />
          <div className="skeleton mt-2 h-3 w-1/3" />
        </div>
      ))}
    </div>
  );
}
