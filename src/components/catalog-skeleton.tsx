import { MediaGridSkeleton } from "./media-grid";

export function CatalogSkeleton() {
  return (
    <div className="container-page pt-10 sm:pt-14" role="status" aria-label="Carregando">
      <div className="skeleton h-11 w-56" />
      <div className="skeleton mt-4 h-4 w-80 max-w-full" />
      <div className="skeleton mt-8 mb-10 h-64 w-full" />
      <MediaGridSkeleton />
      <span className="sr-only">Carregando conteúdo…</span>
    </div>
  );
}
