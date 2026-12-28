import "server-only";
import { cacheLife } from "next/cache";
import { getTmdbConfig } from "./env";
import {
  TV_STATUS_OPTIONS,
  type AdultFilter,
  type CatalogFilters,
  type CatalogStatus,
  type SortOption,
} from "./search-params";
import {
  parseGenres,
  parseMediaDetails,
  parseMediaPage,
  parseMovieCollection,
  parsePersonDetails,
  parsePersonPage,
  parseSeasonDetails,
  TMDB_MAX_PAGE,
  type Genre,
  type MediaDetails,
  type MediaPage,
  type MediaSummary,
  type MediaType,
  type MovieCollection,
  type PersonDetails,
  type PersonPage,
  type SeasonDetails,
} from "./tmdb-types";

const API_BASE = "https://api.themoviedb.org/3";
const TIMEOUT_MS = 8000;

export type TmdbErrorCode =
  | "not_configured"
  | "unauthorized"
  | "not_found"
  | "rate_limited"
  | "timeout"
  | "unavailable"
  | "invalid_response";

export class TmdbError extends Error {
  constructor(readonly code: TmdbErrorCode) {
    super(`TMDB request failed: ${code}`);
    this.name = "TmdbError";
  }
}

type TmdbResult = { ok: true; data: unknown } | { ok: false; code: TmdbErrorCode };

function statusToCode(status: number): TmdbErrorCode {
  if (status === 401 || status === 403) return "unauthorized";
  if (status === 404) return "not_found";
  if (status === 429) return "rate_limited";
  return "unavailable";
}

async function fetchTmdb(path: string, search: string): Promise<TmdbResult> {
  const config = getTmdbConfig();
  if (config.status !== "configured") return { ok: false, code: "not_configured" };

  const url = new URL(`${API_BASE}${path}`);
  url.search = search;
  url.searchParams.set("language", "pt-BR");

  const headers: Record<string, string> = { Accept: "application/json" };
  if (config.credential.kind === "token") {
    headers.Authorization = `Bearer ${config.credential.value}`;
  } else {
    url.searchParams.set("api_key", config.credential.value);
  }

  const signal = AbortSignal.timeout(TIMEOUT_MS);
  try {
    const response = await fetch(url, { headers, signal });
    if (!response.ok) {
      await response.body?.cancel();
      return { ok: false, code: statusToCode(response.status) };
    }
    try {
      return { ok: true, data: await response.json() };
    } catch (error) {
      if (signal.aborted) throw error;
      return { ok: false, code: "invalid_response" };
    }
  } catch (error) {
    if (signal.aborted) return { ok: false, code: "timeout" };
    // Log only the path: the URL may contain the API key.
    console.error(`TMDB network error on ${path}`, error instanceof Error ? error.name : "");
    return { ok: false, code: "unavailable" };
  }
}

const LIFETIMES = {
  seconds: { stale: 30, revalidate: 1, expire: 60 },
  minutes: { stale: 300, revalidate: 60, expire: 3600 },
  hours: { stale: 300, revalidate: 3600, expire: 86400 },
  days: { stale: 300, revalidate: 86400, expire: 604800 },
};

type Lifetime = "minutes" | "hours" | "days";

async function cachedFetch(path: string, search: string, lifetime: Lifetime): Promise<TmdbResult> {
  "use cache";
  const result = await fetchTmdb(path, search);
  if (result.ok) {
    cacheLife(LIFETIMES[lifetime]);
  } else {
    console.warn(`TMDB ${path} failed: ${result.code}`);
    cacheLife(result.code === "not_found" ? LIFETIMES.minutes : LIFETIMES.seconds);
  }
  return result;
}

type RequestOptions = {
  params?: Record<string, string | number>;
  lifetime?: Lifetime;
};

async function request<T>(
  path: string,
  parse: (data: unknown) => T,
  { params = {}, lifetime = "hours" }: RequestOptions = {},
): Promise<T> {
  if (getTmdbConfig().status !== "configured") throw new TmdbError("not_configured");

  const search = new URLSearchParams(
    Object.entries(params)
      .map(([key, value]): [string, string] => [key, String(value)])
      .sort(([a], [b]) => a.localeCompare(b)),
  ).toString();

  const result = await cachedFetch(path, search, lifetime);
  if (!result.ok) throw new TmdbError(result.code);

  try {
    return parse(result.data);
  } catch {
    console.error(`TMDB ${path} returned an unexpected response`);
    throw new TmdbError("invalid_response");
  }
}

export type Collection = "trending" | "popular" | "top_rated";

const PAGE_SIZE = 20;
const ADULT_ONLY_SCAN_PAGES = 8;

function includeAdultParam(adult: AdultFilter): "true" | "false" {
  return adult === "hide" ? "false" : "true";
}

function withoutAdult(page: MediaPage): MediaPage {
  return { ...page, items: page.items.filter((item) => !item.adult) };
}

function withoutAdultPeople(page: PersonPage): PersonPage {
  return { ...page, items: page.items.filter((item) => !item.adult) };
}

async function fetchOnlyAdultPage(
  page: number,
  fetchPage: (tmdbPage: number) => Promise<MediaPage>,
): Promise<MediaPage> {
  const skip = (page - 1) * PAGE_SIZE;
  const needed = skip + PAGE_SIZE;
  const collected: MediaSummary[] = [];
  const seen = new Set<string>();
  let tmdbPage = 1;
  let tmdbTotalPages = 1;
  let requests = 0;
  const maxRequests = Math.min(TMDB_MAX_PAGE, ADULT_ONLY_SCAN_PAGES * page);

  while (collected.length < needed && tmdbPage <= tmdbTotalPages && requests < maxRequests) {
    const result = await fetchPage(tmdbPage);
    tmdbTotalPages = result.totalPages;
    for (const item of result.items) {
      if (!item.adult) continue;
      const key = `${item.type}-${item.id}`;
      if (seen.has(key)) continue;
      seen.add(key);
      collected.push(item);
    }
    tmdbPage += 1;
    requests += 1;
    // Multi search pages can contain only people, which we drop. Keep scanning.
    if (result.totalPages === 0) break;
  }

  const items = collected.slice(skip, skip + PAGE_SIZE);
  const exhausted = tmdbTotalPages === 0 || tmdbPage > tmdbTotalPages;
  const totalResults = exhausted ? collected.length : Math.max(collected.length, needed);
  const totalPages = exhausted
    ? Math.max(1, Math.ceil(collected.length / PAGE_SIZE) || 1)
    : Math.min(TMDB_MAX_PAGE, Math.max(page + (items.length === PAGE_SIZE ? 1 : 0), 1));

  return { page, totalPages, totalResults, items };
}

export function getCollection(type: MediaType, collection: Collection): Promise<MediaPage> {
  const path = collection === "trending" ? `/trending/${type}/week` : `/${type}/${collection}`;
  return request(path, (data) => withoutAdult(parseMediaPage(data, type)));
}

export function getPeople(query: string, page = 1): Promise<PersonPage> {
  if (query) {
    return request("/search/person", parsePersonPage, {
      params: { query, page, include_adult: "false" },
      lifetime: "minutes",
    }).then(withoutAdultPeople);
  }

  return request("/person/popular", parsePersonPage, { params: { page } }).then(withoutAdultPeople);
}

export function searchAll(query: string, page = 1, adult: AdultFilter = "hide"): Promise<MediaPage> {
  const fetchPage = (target: number) =>
    request("/search/multi", (data) => parseMediaPage(data, "multi"), {
      params: { query, page: target, include_adult: includeAdultParam(adult) },
      lifetime: "minutes",
    });

  if (adult === "only") return fetchOnlyAdultPage(page, fetchPage);
  return fetchPage(page).then((result) => (adult === "hide" ? withoutAdult(result) : result));
}

export function getGenres(type: MediaType): Promise<Genre[]> {
  return request(`/genre/${type}/list`, parseGenres, { lifetime: "days" });
}

function utcDate(offsetDays = 0): string {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + offsetDays);
  return date.toISOString().slice(0, 10);
}

function discoverParams(type: MediaType, sort: SortOption): Record<string, string | number> {
  const dateField = type === "movie" ? "primary_release_date" : "first_air_date";
  const titleField = type === "movie" ? "title" : "name";
  switch (sort) {
    case "popularity.asc":
      return { sort_by: "popularity.asc" };
    case "vote_average.desc":
      return { sort_by: "vote_average.desc", "vote_count.gte": 300 };
    case "vote_average.asc":
      return { sort_by: "vote_average.asc", "vote_count.gte": 300 };
    case "date.desc":
      return { sort_by: `${dateField}.desc` };
    case "date.asc":
      return { sort_by: `${dateField}.asc` };
    case "title.asc":
      return { sort_by: `${titleField}.asc` };
    case "title.desc":
      return { sort_by: `${titleField}.desc` };
    case "popularity.desc":
      return { sort_by: "popularity.desc" };
  }
}

function tighterDate(current: string | number | undefined, limit: string, pick: "min" | "max"): string {
  if (typeof current !== "string") return limit;
  if (pick === "min") return current < limit ? current : limit;
  return current > limit ? current : limit;
}

function applyDateRange(
  type: MediaType,
  filters: CatalogFilters,
  params: Record<string, string | number>,
) {
  if (filters.from || filters.to) {
    const field =
      type === "movie" ? "primary_release_date" : filters.dateMode === "episode" ? "air_date" : "first_air_date";
    if (filters.from) params[`${field}.gte`] = filters.from;
    if (filters.to) params[`${field}.lte`] = filters.to;
    return;
  }

  if (!filters.year) return;

  if (type === "movie") {
    params.primary_release_year = filters.year;
    return;
  }

  if (filters.dateMode === "episode") {
    params["air_date.gte"] = `${filters.year}-01-01`;
    params["air_date.lte"] = `${filters.year}-12-31`;
    return;
  }

  params.first_air_date_year = filters.year;
}

function applyStatus(
  type: MediaType,
  status: CatalogStatus | null,
  params: Record<string, string | number>,
) {
  if (!status) return;

  if (type === "tv") {
    const option = TV_STATUS_OPTIONS.find((item) => item.value === status);
    if (option) params.with_status = option.tmdb;
    return;
  }

  if (status === "released") {
    params["primary_release_date.lte"] = tighterDate(params["primary_release_date.lte"], utcDate(), "min");
    return;
  }

  if (status === "upcoming") {
    params["primary_release_date.gte"] = tighterDate(params["primary_release_date.gte"], utcDate(1), "max");
  }
}

export function getCatalog(type: MediaType, filters: CatalogFilters): Promise<MediaPage> {
  const parse = (data: unknown) => parseMediaPage(data, type);
  const adult = filters.adult;

  const fetchPage = (page: number) => {
    if (filters.query) {
      return request(`/search/${type}`, parse, {
        params: { query: filters.query, page, include_adult: includeAdultParam(adult) },
        lifetime: "minutes",
      });
    }

    const params: Record<string, string | number> = {
      ...discoverParams(type, filters.sort),
      page,
      include_adult: includeAdultParam(adult),
    };
    if (filters.genre) params.with_genres = filters.genre;
    applyDateRange(type, filters, params);
    if (filters.cert) {
      params.certification = filters.cert;
      params.certification_country = "BR";
    }
    applyStatus(type, filters.status, params);

    return request(`/discover/${type}`, parse, { params });
  };

  if (adult === "only") return fetchOnlyAdultPage(filters.page, fetchPage);
  return fetchPage(filters.page).then((result) => (adult === "hide" ? withoutAdult(result) : result));
}

async function getOrNull<T>(loader: () => Promise<T>): Promise<T | null> {
  try {
    return await loader();
  } catch (error) {
    if (error instanceof TmdbError && error.code === "not_found") return null;
    throw error;
  }
}

export async function getDetails(type: MediaType, id: number): Promise<MediaDetails | null> {
  const credits = type === "movie" ? "credits" : "aggregate_credits,credits";
  return getOrNull(() =>
    request(`/${type}/${id}`, (data) => parseMediaDetails(data, type), {
      params: {
        append_to_response: `${credits},videos,recommendations,external_ids`,
        include_video_language: "pt,en,null",
      },
    }),
  );
}

export function getMovieCollection(id: number): Promise<MovieCollection | null> {
  return getOrNull(() => request(`/collection/${id}`, parseMovieCollection));
}

export function getSeasonDetails(seriesId: number, seasonNumber: number): Promise<SeasonDetails | null> {
  return getOrNull(() =>
    request(`/tv/${seriesId}/season/${seasonNumber}`, (data) => parseSeasonDetails(data, seriesId), {
      params: { append_to_response: "aggregate_credits" },
    }),
  );
}

export function getPersonDetails(id: number): Promise<PersonDetails | null> {
  return getOrNull(() =>
    request(`/person/${id}`, parsePersonDetails, {
      params: { append_to_response: "combined_credits,external_ids" },
    }),
  );
}
