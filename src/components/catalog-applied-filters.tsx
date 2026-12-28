import Link from "next/link";
import {
  adultFilterLabel,
  buildCatalogHref,
  certificationLabel,
  dateModeLabel,
  dateRangeLabel,
  DEFAULT_SORT,
  statusLabel,
  type CatalogFilters,
} from "@/lib/search-params";
import type { Genre, MediaType } from "@/lib/tmdb-types";
import { CloseIcon } from "./icons";

type AppliedChip = {
  key: string;
  label: string;
  removeLabel: string;
  href: string;
};

type CatalogAppliedFiltersProps = {
  type: MediaType;
  basePath: string;
  filters: CatalogFilters;
  genre: Genre | undefined;
};

function chipHref(basePath: string, filters: CatalogFilters, patch: Partial<CatalogFilters>): string {
  return buildCatalogHref(basePath, { ...filters, ...patch, page: 1 });
}

export function CatalogAppliedFilters({ type, basePath, filters, genre }: CatalogAppliedFiltersProps) {
  const chips: AppliedChip[] = [];
  const searching = filters.query !== "";

  if (!searching && genre) {
    chips.push({
      key: "genre",
      label: `Gênero: ${genre.name}`,
      removeLabel: "Remover filtro de gênero",
      href: chipHref(basePath, filters, { genre: null }),
    });
  }

  const status = searching ? null : statusLabel(type, filters.status);
  if (status) {
    chips.push({
      key: "status",
      label: `Status: ${status}`,
      removeLabel: "Remover filtro de status",
      href: chipHref(basePath, filters, { status: null }),
    });
  }

  const range = searching ? null : dateRangeLabel(filters.from, filters.to);
  if (range) {
    chips.push({
      key: "dates",
      label: range,
      removeLabel: "Remover filtro de datas",
      href: chipHref(basePath, filters, { from: null, to: null }),
    });
  }

  if (!searching && filters.year) {
    chips.push({
      key: "year",
      label: `Ano: ${filters.year}`,
      removeLabel: "Remover filtro de ano",
      href: chipHref(basePath, filters, { year: null }),
    });
  }

  const dateMode = searching ? null : dateModeLabel(type, filters.dateMode, filters.from, filters.to, filters.year);
  if (dateMode) {
    chips.push({
      key: "date-mode",
      label: dateMode,
      removeLabel: "Remover filtro de período",
      href: chipHref(basePath, filters, { dateMode: "release" }),
    });
  } else if (!searching && type === "tv" && filters.dateMode === "episode") {
    chips.push({
      key: "date-mode",
      label: "Episódios exibidos no período",
      removeLabel: "Remover filtro de período",
      href: chipHref(basePath, filters, { dateMode: "release" }),
    });
  }

  const cert = searching ? null : certificationLabel(filters.cert);
  if (cert) {
    chips.push({
      key: "cert",
      label: cert,
      removeLabel: "Remover filtro de classificação",
      href: chipHref(basePath, filters, { cert: null }),
    });
  }

  const adult = adultFilterLabel(filters.adult);
  if (adult) {
    chips.push({
      key: "adult",
      label: adult,
      removeLabel: "Remover filtro de conteúdo",
      href: chipHref(basePath, filters, { adult: "hide" }),
    });
  }

  const canClear = Boolean(
    filters.query ||
      chips.length > 0 ||
      (!searching && filters.sort !== DEFAULT_SORT) ||
      (!searching && type === "tv" && filters.dateMode === "episode"),
  );

  if (chips.length === 0 && !canClear) return null;

  return (
    <div className="mt-4 flex flex-wrap items-center gap-2">
      {chips.length > 0 && (
        <ul className="flex flex-wrap items-center gap-2" aria-label="Filtros ativos">
          {chips.map((chip) => (
            <li key={chip.key}>
              <Link
                href={chip.href}
                className="inline-flex items-center gap-1.5 rounded-full border border-accent/30 bg-accent/10 px-3 py-1.5 text-sm text-fg transition-colors hover:border-accent/60"
                aria-label={chip.removeLabel}
              >
                {chip.label}
                <CloseIcon className="size-3.5 text-muted" />
              </Link>
            </li>
          ))}
        </ul>
      )}
      {canClear && (
        <Link
          href={basePath}
          className="inline-flex items-center gap-1.5 rounded-full border border-white/10 px-3 py-1.5 text-sm text-muted transition-colors hover:border-white/20 hover:text-fg"
        >
          <CloseIcon className="size-3.5" />
          Limpar filtros
        </Link>
      )}
    </div>
  );
}
