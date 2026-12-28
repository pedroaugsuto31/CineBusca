export function DetailsSkeleton() {
  return (
    <div className="container-page pt-16" role="status" aria-label="Carregando detalhes">
      <div className="grid gap-8 sm:grid-cols-[200px_1fr] md:grid-cols-[260px_1fr] md:gap-10">
        <div className="skeleton mx-auto aspect-[2/3] w-48 sm:w-full" />
        <div className="space-y-4 self-end">
          <div className="skeleton h-4 w-20" />
          <div className="skeleton h-12 w-3/4" />
          <div className="skeleton h-6 w-1/2" />
          <div className="skeleton h-24 w-full max-w-3xl" />
        </div>
      </div>
      <span className="sr-only">Carregando detalhes…</span>
    </div>
  );
}
