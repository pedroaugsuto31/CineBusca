import { CREDITS_PAGE_SIZE } from "./tmdb-types";

export function paginateItems<T>(items: T[], page: number, pageSize = CREDITS_PAGE_SIZE) {
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize) || 1);
  const current = Math.min(Math.max(page, 1), totalPages);
  const start = (current - 1) * pageSize;
  return {
    items: items.slice(start, start + pageSize),
    page: current,
    totalPages,
    totalResults: items.length,
  };
}
