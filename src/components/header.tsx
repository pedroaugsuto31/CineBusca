import Link from "next/link";
import { Suspense } from "react";
import { FilmIcon } from "./icons";
import { NavLinks, NavList } from "./nav-links";

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-white/5 bg-ink/80 backdrop-blur-xl">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2.5 rounded-lg font-semibold tracking-tight"
        >
          <span className="grid size-9 place-items-center rounded-xl bg-accent text-on-accent">
            <FilmIcon className="size-5" />
          </span>
          <span className="sr-only text-lg sm:not-sr-only">
            Cine<span className="text-accent">busca</span>
          </span>
        </Link>

        <nav aria-label="Principal">
          <Suspense fallback={<NavList pathname={null} />}>
            <NavLinks />
          </Suspense>
        </nav>
      </div>
    </header>
  );
}
