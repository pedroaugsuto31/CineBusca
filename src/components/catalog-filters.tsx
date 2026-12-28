"use client";

import { useRouter } from "next/navigation";
import { useOptimistic, useTransition, type ReactNode } from "react";
import {
  ADULT_OPTIONS,
  buildCatalogHref,
  CERTIFICATION_OPTIONS,
  DATE_MODE_OPTIONS,
  DEFAULT_SORT,
  MAX_CATALOG_DATE,
  MIN_CATALOG_DATE,
  sortOptions,
  statusOptions,
  type CatalogFilters,
} from "@/lib/search-params";
import type { Genre, MediaType } from "@/lib/tmdb-types";

type CatalogFilterControlsProps = {
  type: MediaType;
  basePath: string;
  filters: CatalogFilters;
  genres: Genre[];
  years: number[];
};

const LABEL_CLASS = "mb-1.5 block text-xs font-medium tracking-wide text-muted";

function FilterField({
  id,
  label,
  children,
}: {
  id: string;
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="min-w-0">
      <label htmlFor={id} className={LABEL_CLASS}>
        {label}
      </label>
      {children}
    </div>
  );
}

export function CatalogFilterControls({ type, basePath, filters, genres, years }: CatalogFilterControlsProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [current, setCurrent] = useOptimistic(filters);
  const disabled = filters.query !== "";
  const statuses = statusOptions(type);
  const sorts = sortOptions(type);
  const dateActive = Boolean(
    current.year || current.from || current.to || (type === "tv" && current.dateMode === "episode"),
  );

  function update(next: Partial<CatalogFilters>) {
    const updated = { ...current, ...next, page: 1 };
    startTransition(() => {
      setCurrent(updated);
      router.push(buildCatalogHref(basePath, updated), { scroll: false });
    });
  }

  return (
    <div className={`grid gap-4 transition-opacity ${pending ? "opacity-60" : ""}`} aria-busy={pending}>
      <div className="flex flex-col gap-3">
        <h2 className="text-sm font-semibold tracking-tight text-fg">Filtros</h2>
        <div className="w-full sm:max-w-72">
          <FilterField id="sort-filter" label="Ordenar por">
            <select
              id="sort-filter"
              className="field w-full"
              data-active={current.sort !== DEFAULT_SORT}
              value={current.sort}
              disabled={disabled}
              onChange={(event) => {
                const option = sorts.find((item) => item.value === event.target.value);
                if (option) update({ sort: option.value });
              }}
            >
              {sorts.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </FilterField>
        </div>
      </div>

      <div className="grid items-end gap-3 min-[30rem]:grid-cols-2 xl:grid-cols-3">
        <FilterField id="genre-filter" label="Gênero">
          <select
            id="genre-filter"
            className="field w-full"
            data-active={current.genre !== null}
            value={current.genre ?? ""}
            disabled={disabled}
            onChange={(event) => update({ genre: event.target.value ? Number(event.target.value) : null })}
          >
            <option value="">Todos os gêneros</option>
            {genres.map((genre) => (
              <option key={genre.id} value={genre.id}>
                {genre.name}
              </option>
            ))}
          </select>
        </FilterField>

        <FilterField id="status-filter" label="Status">
          <select
            id="status-filter"
            className="field w-full"
            data-active={current.status !== null}
            value={current.status ?? ""}
            disabled={disabled}
            onChange={(event) => {
              const option = statuses.find((item) => item.value === event.target.value);
              update({ status: option?.value ?? null });
            }}
          >
            <option value="">Todos os status</option>
            {statuses.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </FilterField>

        <FilterField id="adult-filter" label="Conteúdo">
          <select
            id="adult-filter"
            className="field w-full"
            data-active={current.adult !== "hide"}
            value={current.adult}
            onChange={(event) => {
              const option = ADULT_OPTIONS.find((item) => item.value === event.target.value);
              if (option) update({ adult: option.value });
            }}
          >
            {ADULT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </FilterField>

        <fieldset
          className={`min-w-0 rounded-xl border p-3 min-[30rem]:col-span-2 xl:col-span-3 ${
            dateActive ? "border-accent/50" : "border-white/8"
          }`}
          disabled={disabled}
        >
          <legend className="px-1 text-xs font-medium tracking-wide text-muted">
            {type === "movie" ? "Lançamento" : "Período"}
          </legend>
          <div className={`grid gap-3 ${type === "tv" ? "sm:grid-cols-2 xl:grid-cols-4" : "sm:grid-cols-3"}`}>
            <FilterField id="year-filter" label="Ano">
              <select
                id="year-filter"
                className="field w-full"
                data-active={current.year !== null}
                value={current.year ?? ""}
                disabled={disabled}
                onChange={(event) =>
                  update({
                    year: event.target.value ? Number(event.target.value) : null,
                    from: null,
                    to: null,
                  })
                }
              >
                <option value="">Todos os anos</option>
                {years.map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </select>
            </FilterField>
            <FilterField id="from-filter" label="De">
              <input
                id="from-filter"
                type="date"
                className="field w-full"
                data-active={current.from !== null}
                value={current.from ?? ""}
                min={MIN_CATALOG_DATE}
                max={current.to ?? MAX_CATALOG_DATE}
                disabled={disabled}
                onChange={(event) => update({ from: event.target.value || null, year: null })}
              />
            </FilterField>
            <FilterField id="to-filter" label="Até">
              <input
                id="to-filter"
                type="date"
                className="field w-full"
                data-active={current.to !== null}
                value={current.to ?? ""}
                min={current.from ?? MIN_CATALOG_DATE}
                max={MAX_CATALOG_DATE}
                disabled={disabled}
                onChange={(event) => update({ to: event.target.value || null, year: null })}
              />
            </FilterField>
            {type === "tv" && (
              <FilterField id="date-mode-filter" label="Considerar">
                <select
                  id="date-mode-filter"
                  className="field w-full"
                  data-active={current.dateMode === "episode"}
                  value={current.dateMode}
                  disabled={disabled}
                  onChange={(event) => {
                    const option = DATE_MODE_OPTIONS.find((item) => item.value === event.target.value);
                    update({ dateMode: option?.value ?? "release" });
                  }}
                >
                  {DATE_MODE_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </FilterField>
            )}
          </div>
        </fieldset>

        <div className="min-[30rem]:col-span-2 xl:col-span-3">
          <p id="cert-filter-label" className={LABEL_CLASS}>
            Classificação
          </p>
          <div className="flex flex-wrap gap-2" role="group" aria-labelledby="cert-filter-label">
            <button
              type="button"
              className={`rounded-full border px-3 py-1.5 text-sm transition-colors ${
                current.cert === null
                  ? "border-accent bg-accent font-semibold text-on-accent"
                  : "border-white/10 text-muted hover:border-white/20 hover:text-fg"
              }`}
              aria-pressed={current.cert === null}
              disabled={disabled}
              onClick={() => update({ cert: null })}
            >
              Todas
            </button>
            {CERTIFICATION_OPTIONS.map((option) => {
              const selected = current.cert === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  className={`rounded-full border px-3 py-1.5 text-sm transition-colors ${
                    selected
                      ? "border-accent bg-accent font-semibold text-on-accent"
                      : "border-white/10 text-muted hover:border-white/20 hover:text-fg"
                  }`}
                  aria-pressed={selected}
                  aria-label={option.label}
                  disabled={disabled}
                  onClick={() => update({ cert: option.value })}
                >
                  {option.value === "L" ? "L" : option.value}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
