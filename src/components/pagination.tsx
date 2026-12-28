import Link from "next/link";
import { ChevronLeftIcon, ChevronRightIcon } from "./icons";

type PaginationProps = {
  page: number;
  totalPages: number;
  hrefFor: (page: number) => string;
};

function visiblePages(page: number, total: number): (number | "gap-start" | "gap-end")[] {
  const pages = new Set([1, total, page - 1, page, page + 1]);
  const sorted = [...pages].filter((n) => n >= 1 && n <= total).sort((a, b) => a - b);
  const result: (number | "gap-start" | "gap-end")[] = [];
  sorted.forEach((n, index) => {
    const previous = sorted[index - 1];
    if (previous !== undefined && n - previous > 1) {
      result.push(n <= page ? "gap-start" : "gap-end");
    }
    result.push(n);
  });
  return result;
}

const itemClass =
  "grid h-10 min-w-10 place-items-center rounded-full px-3 text-sm font-medium transition-colors";

export function Pagination({ page, totalPages, hrefFor }: PaginationProps) {
  if (totalPages <= 1) return null;

  return (
    <nav aria-label="Paginação" className="mt-12 flex flex-wrap items-center justify-center gap-1.5">
      {page > 1 ? (
        <Link href={hrefFor(page - 1)} rel="prev" className={`${itemClass} bg-surface hover:bg-elevated`}>
          <ChevronLeftIcon className="size-4" />
          <span className="sr-only">Página anterior</span>
        </Link>
      ) : (
        <span className={`${itemClass} text-muted/40`} aria-hidden="true">
          <ChevronLeftIcon className="size-4" />
        </span>
      )}

      {visiblePages(page, totalPages).map((entry) =>
        typeof entry === "string" ? (
          <span key={entry} className="px-1 text-muted" aria-hidden="true">
            …
          </span>
        ) : (
          <Link
            key={entry}
            href={hrefFor(entry)}
            aria-current={entry === page ? "page" : undefined}
            aria-label={`Página ${entry}`}
            className={`${itemClass} ${
              entry === page ? "bg-accent text-on-accent" : "text-muted hover:bg-surface hover:text-fg"
            }`}
          >
            {entry}
          </Link>
        ),
      )}

      {page < totalPages ? (
        <Link href={hrefFor(page + 1)} rel="next" className={`${itemClass} bg-surface hover:bg-elevated`}>
          <ChevronRightIcon className="size-4" />
          <span className="sr-only">Próxima página</span>
        </Link>
      ) : (
        <span className={`${itemClass} text-muted/40`} aria-hidden="true">
          <ChevronRightIcon className="size-4" />
        </span>
      )}
    </nav>
  );
}
