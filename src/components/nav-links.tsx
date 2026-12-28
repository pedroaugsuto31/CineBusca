"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", label: "Início" },
  { href: "/filmes", label: "Filmes" },
  { href: "/series", label: "Séries" },
  { href: "/pessoas", label: "Pessoas" },
];

export function NavList({ pathname }: { pathname: string | null }) {
  return (
    <ul className="flex items-center gap-1 rounded-full border border-white/5 bg-white/[0.03] p-1">
      {LINKS.map(({ href, label }) => {
        const active =
          pathname !== null &&
          (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`));
        return (
          <li key={href}>
            <Link
              href={href}
              aria-current={active ? "page" : undefined}
              className={`block rounded-full px-3 py-1.5 text-sm font-medium transition-colors sm:px-4 ${
                active ? "bg-white/10 text-fg" : "text-muted hover:text-fg"
              }`}
            >
              {label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export function NavLinks() {
  return <NavList pathname={usePathname()} />;
}
