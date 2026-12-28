export function Footer() {
  return (
    <footer className="mt-20 border-t border-white/5">
      <div className="container-page flex flex-col gap-3 py-8 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
        <p className="font-medium text-fg/80">
          Cine<span className="text-accent">busca</span>
        </p>
        <p className="max-w-xl sm:text-right">
          Dados e imagens fornecidos pelo{" "}
          <a
            href="https://www.themoviedb.org/"
            target="_blank"
            rel="noreferrer"
            className="font-semibold text-fg underline-offset-4 hover:underline"
          >
            TMDB
          </a>
          . Este produto usa a API do TMDB, mas não é endossado nem certificado pelo TMDB.
        </p>
      </div>
    </footer>
  );
}
