import type { MediaType } from "./tmdb-types";

export type RawSearchParams = Record<string, string | string[] | undefined>;

export const SORT_OPTIONS = [
  { value: "popularity.desc", label: "Popularidade decrescente" },
  { value: "popularity.asc", label: "Popularidade crescente" },
  { value: "vote_average.desc", label: "Nota decrescente" },
  { value: "vote_average.asc", label: "Nota crescente" },
  { value: "date.desc", label: "Data de lançamento decrescente" },
  { value: "date.asc", label: "Data de lançamento crescente" },
  { value: "title.asc", label: "Título (A-Z)" },
  { value: "title.desc", label: "Título (Z-A)" },
] as const;

export type SortOption = (typeof SORT_OPTIONS)[number]["value"];

const SORT_ALIASES: Record<string, SortOption> = {
  popular: "popularity.desc",
  rating: "vote_average.desc",
  recent: "date.desc",
};

export const DEFAULT_SORT: SortOption = "popularity.desc";

/** TMDB discover/movie has no status filter; these map to primary release dates. */
export const MOVIE_STATUS_OPTIONS = [
  { value: "released", label: "Lançado" },
  { value: "upcoming", label: "Em breve" },
] as const;

/** TMDB discover/tv `with_status` values. */
export const TV_STATUS_OPTIONS = [
  { value: "returning", label: "Em exibição", tmdb: 0 },
  { value: "planned", label: "Planejado", tmdb: 1 },
  { value: "in_production", label: "Em produção", tmdb: 2 },
  { value: "ended", label: "Finalizada", tmdb: 3 },
  { value: "canceled", label: "Cancelada", tmdb: 4 },
  { value: "pilot", label: "Piloto", tmdb: 5 },
] as const;

export type MovieStatus = (typeof MOVIE_STATUS_OPTIONS)[number]["value"];
export type TvStatus = (typeof TV_STATUS_OPTIONS)[number]["value"];
export type CatalogStatus = MovieStatus | TvStatus;

export const ADULT_OPTIONS = [
  { value: "hide", label: "Ocultar conteúdo adulto" },
  { value: "include", label: "Incluir conteúdo adulto" },
  { value: "only", label: "Somente conteúdo adulto" },
] as const;

export type AdultFilter = (typeof ADULT_OPTIONS)[number]["value"];

export const CERTIFICATION_OPTIONS = [
  { value: "L", label: "Livre" },
  { value: "10", label: "10 anos" },
  { value: "12", label: "12 anos" },
  { value: "14", label: "14 anos" },
  { value: "16", label: "16 anos" },
  { value: "18", label: "18 anos" },
] as const;

export type Certification = (typeof CERTIFICATION_OPTIONS)[number]["value"];

export const DATE_MODE_OPTIONS = [
  { value: "release", label: "Data de estreia" },
  { value: "episode", label: "Episódios exibidos no período" },
] as const;

export type DateMode = (typeof DATE_MODE_OPTIONS)[number]["value"];

export type CatalogFilters = {
  query: string;
  genre: number | null;
  status: CatalogStatus | null;
  from: string | null;
  to: string | null;
  year: number | null;
  dateMode: DateMode;
  cert: Certification | null;
  sort: SortOption;
  adult: AdultFilter;
  page: number;
};

export const MAX_QUERY_LENGTH = 100;
export const MIN_CATALOG_YEAR = 1900;
export const MAX_CATALOG_YEAR = 2100;
export const MIN_CATALOG_DATE = `${MIN_CATALOG_YEAR}-01-01`;
export const MAX_CATALOG_DATE = `${MAX_CATALOG_YEAR}-12-31`;
const MAX_PAGE = 500;
const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

function first(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value) ?? "";
}

export function parsePositiveInt(value: string | undefined, max = 2_147_483_647): number | null {
  if (!value || !/^\d{1,10}$/.test(value)) return null;
  const parsed = Number(value);
  return parsed >= 1 && parsed <= max ? parsed : null;
}

export function parseQuery(params: RawSearchParams): string {
  return first(params.q).replace(/\s+/g, " ").trim().slice(0, MAX_QUERY_LENGTH).trim();
}

export function parsePage(params: RawSearchParams): number {
  return parseNamedPage(params, "page");
}

export function parseNamedPage(params: RawSearchParams, key: string): number {
  return parsePositiveInt(first(params[key]), MAX_PAGE) ?? 1;
}

export function buildPeopleHref(query: string, page = 1): string {
  const params = new URLSearchParams();
  if (query) params.set("q", query);
  if (page > 1) params.set("page", String(page));
  const search = params.toString();
  return search ? `/pessoas?${search}` : "/pessoas";
}

export function buildPersonDetailsHref(id: number, actingPage = 1, crewPage = 1): string {
  const params = new URLSearchParams();
  if (actingPage > 1) params.set("atuacao", String(actingPage));
  if (crewPage > 1) params.set("equipe", String(crewPage));
  const search = params.toString();
  return search ? `/pessoas/${id}?${search}` : `/pessoas/${id}`;
}

export function buildCreditsHref(basePath: string, page = 1): string {
  return page > 1 ? `${basePath}?page=${page}` : basePath;
}

export function parseAdultFilter(params: RawSearchParams): AdultFilter {
  const value = first(params.adult);
  return ADULT_OPTIONS.find((option) => option.value === value)?.value ?? "hide";
}

export function adultFilterLabel(adult: AdultFilter): string | null {
  if (adult === "hide") return null;
  return ADULT_OPTIONS.find((option) => option.value === adult)?.label ?? null;
}

export function maxCatalogYear(now: Date): number {
  return Math.min(now.getUTCFullYear() + 2, MAX_CATALOG_YEAR);
}

export function listCatalogYears(maxYear: number): number[] {
  const years: number[] = [];
  for (let year = maxYear; year >= MIN_CATALOG_YEAR; year -= 1) years.push(year);
  return years;
}

export function statusOptions(type: MediaType) {
  return type === "movie" ? MOVIE_STATUS_OPTIONS : TV_STATUS_OPTIONS;
}

export function statusLabel(type: MediaType, status: CatalogStatus | null): string | null {
  if (!status) return null;
  return statusOptions(type).find((option) => option.value === status)?.label ?? null;
}

export function sortOptions(type: MediaType) {
  if (type === "movie") return SORT_OPTIONS;
  return SORT_OPTIONS.map((option) => {
    if (option.value === "date.desc") return { ...option, label: "Data de estreia decrescente" };
    if (option.value === "date.asc") return { ...option, label: "Data de estreia crescente" };
    return option;
  });
}

export function sortLabel(type: MediaType, sort: SortOption): string | null {
  if (sort === DEFAULT_SORT) return null;
  return sortOptions(type).find((option) => option.value === sort)?.label ?? null;
}

export function certificationLabel(cert: Certification | null): string | null {
  if (!cert) return null;
  return CERTIFICATION_OPTIONS.find((option) => option.value === cert)?.label ?? null;
}

export function dateModeLabel(
  type: MediaType,
  dateMode: DateMode,
  from: string | null,
  to: string | null,
  year: number | null = null,
): string | null {
  if (type !== "tv" || dateMode !== "episode" || (!from && !to && !year)) return null;
  return DATE_MODE_OPTIONS.find((option) => option.value === dateMode)?.label ?? null;
}

export function dateRangeLabel(from: string | null, to: string | null): string | null {
  if (from && to) return `${formatCatalogDate(from)} a ${formatCatalogDate(to)}`;
  if (from) return `A partir de ${formatCatalogDate(from)}`;
  if (to) return `Até ${formatCatalogDate(to)}`;
  return null;
}

function formatCatalogDate(value: string): string {
  const [year, month, day] = value.split("-");
  return `${day}/${month}/${year}`;
}

function parseSort(value: string): SortOption {
  return SORT_OPTIONS.find((option) => option.value === value)?.value ?? SORT_ALIASES[value] ?? DEFAULT_SORT;
}

function parseYear(value: string): number | null {
  const year = parsePositiveInt(value, MAX_CATALOG_YEAR);
  return year !== null && year >= MIN_CATALOG_YEAR ? year : null;
}

export function parseCatalogDate(value: string): string | null {
  const match = DATE_PATTERN.exec(value);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (year < MIN_CATALOG_YEAR || year > MAX_CATALOG_YEAR) return null;
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) {
    return null;
  }
  return value;
}

function parseDateRange(params: RawSearchParams): { from: string | null; to: string | null } {
  const from = parseCatalogDate(first(params.from));
  const to = parseCatalogDate(first(params.to));
  if (from && to && from > to) return { from: null, to: null };
  return { from, to };
}

function parseStatus(type: MediaType, value: string): CatalogStatus | null {
  return statusOptions(type).find((option) => option.value === value)?.value ?? null;
}

function parseCertification(value: string): Certification | null {
  return CERTIFICATION_OPTIONS.find((option) => option.value === value)?.value ?? null;
}

function parseDateMode(type: MediaType, value: string): DateMode {
  if (type !== "tv") return "release";
  return DATE_MODE_OPTIONS.find((option) => option.value === value)?.value ?? "release";
}

export function parseCatalogFilters(params: RawSearchParams, type: MediaType): CatalogFilters {
  const query = parseQuery(params);
  const range = query ? { from: null, to: null } : parseDateRange(params);
  return {
    query,
    // Catalog filters stay inactive while a text search is active.
    genre: query ? null : parsePositiveInt(first(params.genre)),
    status: query ? null : parseStatus(type, first(params.status)),
    from: range.from,
    to: range.to,
    year: query || range.from || range.to ? null : parseYear(first(params.year)),
    dateMode: query ? "release" : parseDateMode(type, first(params.date)),
    cert: query ? null : parseCertification(first(params.cert)),
    sort: query ? DEFAULT_SORT : parseSort(first(params.sort)),
    adult: parseAdultFilter(params),
    page: parsePage(params),
  };
}

export function buildCatalogHref(basePath: string, filters: Partial<CatalogFilters>): string {
  const params = new URLSearchParams();
  if (filters.query) {
    params.set("q", filters.query);
  } else {
    if (filters.genre) params.set("genre", String(filters.genre));
    if (filters.status) params.set("status", filters.status);
    if (filters.from) params.set("from", filters.from);
    if (filters.to) params.set("to", filters.to);
    if (filters.year && !filters.from && !filters.to) params.set("year", String(filters.year));
    if (filters.dateMode === "episode") params.set("date", "episode");
    if (filters.cert) params.set("cert", filters.cert);
    if (filters.sort && filters.sort !== DEFAULT_SORT) params.set("sort", filters.sort);
  }
  if (filters.adult && filters.adult !== "hide") params.set("adult", filters.adult);
  if (filters.page && filters.page > 1) params.set("page", String(filters.page));
  const search = params.toString();
  return search ? `${basePath}?${search}` : basePath;
}
