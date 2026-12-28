import { cacheLife } from "next/cache";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { DEFAULT_SORT, type CatalogFilters } from "./search-params";
import {
  getCatalog,
  getCollection,
  getDetails,
  getMovieCollection,
  getPeople,
  getPersonDetails,
  getSeasonDetails,
  searchAll,
  TmdbError,
} from "./tmdb";

vi.mock("next/cache", () => ({ cacheLife: vi.fn() }));

const TOKEN = "eyJhbGciOiJIUzI1NiJ9.payload.signature";
const KEY = "0123456789abcdef0123456789abcdef";
const emptyPage = { page: 1, total_pages: 0, total_results: 0, results: [] };

function catalogFilters(overrides: Partial<CatalogFilters> = {}): CatalogFilters {
  return {
    query: "",
    genre: null,
    status: null,
    from: null,
    to: null,
    year: null,
    dateMode: "release",
    cert: null,
    sort: DEFAULT_SORT,
    adult: "hide",
    page: 1,
    ...overrides,
  };
}

const fetchMock = vi.fn<typeof fetch>();

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
}

function lastRequest() {
  const [input, init] = fetchMock.mock.calls.at(-1) ?? [];
  return { url: new URL(String(input)), init };
}

beforeEach(() => {
  fetchMock.mockReset();
  vi.mocked(cacheLife).mockClear();
  vi.stubGlobal("fetch", fetchMock);
  vi.stubEnv("TMDB_ACCESS_TOKEN", TOKEN);
  vi.stubEnv("TMDB_API_KEY", "");
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("tmdb client", () => {
  it("sends the bearer token and language", async () => {
    fetchMock.mockResolvedValue(json(emptyPage));
    await getCollection("movie", "trending");

    const { url, init } = lastRequest();
    expect(url.pathname).toBe("/3/trending/movie/week");
    expect(url.searchParams.get("language")).toBe("pt-BR");
    expect(url.searchParams.has("api_key")).toBe(false);
    expect(init?.headers).toMatchObject({ Authorization: `Bearer ${TOKEN}` });
    expect(init?.signal).toBeInstanceOf(AbortSignal);
    expect(cacheLife).toHaveBeenCalledWith(expect.objectContaining({ revalidate: 3600 }));
  });

  it("uses the API key when no token is set", async () => {
    vi.stubEnv("TMDB_ACCESS_TOKEN", "");
    vi.stubEnv("TMDB_API_KEY", KEY);
    fetchMock.mockResolvedValue(json(emptyPage));
    await searchAll("duna", 2);

    const { url } = lastRequest();
    expect(url.pathname).toBe("/3/search/multi");
    expect(url.searchParams.get("api_key")).toBe(KEY);
    expect(url.searchParams.get("query")).toBe("duna");
    expect(url.searchParams.get("page")).toBe("2");
    expect(url.searchParams.get("include_adult")).toBe("false");
  });

  it("does not call TMDB without credentials", async () => {
    vi.stubEnv("TMDB_ACCESS_TOKEN", "");
    await expect(getCollection("tv", "popular")).rejects.toMatchObject({ code: "not_configured" });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("builds discover and search catalog requests", async () => {
    fetchMock.mockImplementation(async () => json(emptyPage));

    await getCatalog(
      "tv",
      catalogFilters({
        genre: 18,
        status: "ended",
        from: "2011-01-01",
        to: "2011-12-31",
        cert: "14",
        sort: "vote_average.desc",
        page: 2,
      }),
    );
    let { url } = lastRequest();
    expect(url.pathname).toBe("/3/discover/tv");
    expect(url.searchParams.get("with_genres")).toBe("18");
    expect(url.searchParams.get("with_status")).toBe("3");
    expect(url.searchParams.get("first_air_date.gte")).toBe("2011-01-01");
    expect(url.searchParams.get("first_air_date.lte")).toBe("2011-12-31");
    expect(url.searchParams.get("certification")).toBe("14");
    expect(url.searchParams.get("certification_country")).toBe("BR");
    expect(url.searchParams.get("sort_by")).toBe("vote_average.desc");
    expect(url.searchParams.get("include_adult")).toBe("false");

    await getCatalog(
      "tv",
      catalogFilters({
        from: "2020-01-01",
        to: "2024-12-31",
        dateMode: "episode",
        sort: "title.asc",
      }),
    );
    ({ url } = lastRequest());
    expect(url.searchParams.get("air_date.gte")).toBe("2020-01-01");
    expect(url.searchParams.get("air_date.lte")).toBe("2024-12-31");
    expect(url.searchParams.has("first_air_date.gte")).toBe(false);
    expect(url.searchParams.get("sort_by")).toBe("name.asc");

    await getCatalog("movie", catalogFilters({ from: "2024-01-01", to: "2024-12-31", sort: "date.desc" }));
    ({ url } = lastRequest());
    expect(url.searchParams.get("sort_by")).toBe("primary_release_date.desc");
    expect(url.searchParams.get("primary_release_date.gte")).toBe("2024-01-01");
    expect(url.searchParams.get("primary_release_date.lte")).toBe("2024-12-31");
    expect(url.searchParams.has("primary_release_year")).toBe(false);

    await getCatalog("movie", catalogFilters({ status: "released" }));
    ({ url } = lastRequest());
    expect(url.searchParams.get("primary_release_date.lte")).toMatch(/^\d{4}-\d{2}-\d{2}$/);

    await getCatalog("movie", catalogFilters({ status: "released", from: "2020-01-01", to: "2099-12-31" }));
    ({ url } = lastRequest());
    expect(url.searchParams.get("primary_release_date.gte")).toBe("2020-01-01");
    const releasedLte = url.searchParams.get("primary_release_date.lte");
    expect(releasedLte).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(releasedLte && releasedLte < "2099-12-31").toBe(true);

    await getCatalog("movie", catalogFilters({ status: "upcoming", sort: "date.desc" }));
    ({ url } = lastRequest());
    expect(url.searchParams.get("primary_release_date.gte")).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(url.searchParams.has("primary_release_date.lte")).toBe(false);

    await getCatalog(
      "movie",
      catalogFilters({ status: "upcoming", from: "2020-01-01", to: "2099-06-01", cert: "L", sort: "title.desc" }),
    );
    ({ url } = lastRequest());
    const upcomingGte = url.searchParams.get("primary_release_date.gte");
    expect(upcomingGte && upcomingGte > "2020-01-01").toBe(true);
    expect(url.searchParams.get("primary_release_date.lte")).toBe("2099-06-01");
    expect(url.searchParams.get("certification")).toBe("L");
    expect(url.searchParams.get("sort_by")).toBe("title.desc");

    await getCatalog("movie", catalogFilters({ query: "matrix", adult: "include" }));
    ({ url } = lastRequest());
    expect(url.pathname).toBe("/3/search/movie");
    expect(url.searchParams.get("include_adult")).toBe("true");

    await getCatalog("movie", catalogFilters({ year: 2024 }));
    ({ url } = lastRequest());
    expect(url.searchParams.get("primary_release_year")).toBe("2024");
    expect(url.searchParams.has("primary_release_date.gte")).toBe(false);

    await getCatalog("tv", catalogFilters({ year: 2020 }));
    ({ url } = lastRequest());
    expect(url.searchParams.get("first_air_date_year")).toBe("2020");
    expect(url.searchParams.has("air_date.gte")).toBe(false);

    await getCatalog("tv", catalogFilters({ year: 2020, dateMode: "episode" }));
    ({ url } = lastRequest());
    expect(url.searchParams.get("air_date.gte")).toBe("2020-01-01");
    expect(url.searchParams.get("air_date.lte")).toBe("2020-12-31");
    expect(url.searchParams.has("first_air_date_year")).toBe(false);

    await getCatalog("movie", catalogFilters({ year: 2024, from: "2020-01-01", to: "2020-12-31" }));
    ({ url } = lastRequest());
    expect(url.searchParams.get("primary_release_date.gte")).toBe("2020-01-01");
    expect(url.searchParams.get("primary_release_date.lte")).toBe("2020-12-31");
    expect(url.searchParams.has("primary_release_year")).toBe(false);
  });

  it("keeps only adult titles and scans extra pages", async () => {
    fetchMock.mockImplementation(async (input) => {
      const url = new URL(String(input));
      const page = Number(url.searchParams.get("page") ?? "1");
      return json({
        page,
        total_pages: 2,
        total_results: 2,
        results: [
          {
            id: page,
            title: page === 1 ? "Comum" : "Adulto",
            adult: page === 2,
            overview: "",
            poster_path: null,
            backdrop_path: null,
            release_date: "2020-01-01",
            vote_average: 1,
            vote_count: 1,
          },
        ],
      });
    });

    const catalog = await getCatalog("movie", catalogFilters({ adult: "only" }));

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(catalog.items.map((item) => item.title)).toEqual(["Adulto"]);
    expect(lastRequest().url.searchParams.get("include_adult")).toBe("true");
  });

  it("keeps scanning multi search pages that only contain people", async () => {
    fetchMock.mockImplementation(async (input) => {
      const url = new URL(String(input));
      const page = Number(url.searchParams.get("page") ?? "1");
      if (page === 1) {
        return json({
          page: 1,
          total_pages: 2,
          total_results: 2,
          results: [{ id: 9, name: "Ator", media_type: "person", adult: false }],
        });
      }
      return json({
        page: 2,
        total_pages: 2,
        total_results: 2,
        results: [
          {
            id: 3,
            title: "Adulto",
            media_type: "movie",
            adult: true,
            overview: "",
            poster_path: null,
            backdrop_path: null,
            release_date: "2020-01-01",
            vote_average: 1,
            vote_count: 1,
          },
        ],
      });
    });

    const catalog = await searchAll("xxx", 1, "only");
    expect(catalog.items.map((item) => item.title)).toEqual(["Adulto"]);
  });

  it.each([
    [401, "unauthorized"],
    [429, "rate_limited"],
    [500, "unavailable"],
  ])("maps HTTP %i to %s and caches failures briefly", async (status, code) => {
    fetchMock.mockResolvedValue(json({}, status));
    await expect(getCollection("movie", "popular")).rejects.toMatchObject({ code });
    expect(cacheLife).toHaveBeenCalledWith(expect.objectContaining({ revalidate: 1 }));
  });

  it("maps network failures and invalid payloads", async () => {
    fetchMock.mockRejectedValueOnce(new TypeError("fetch failed"));
    await expect(getCollection("movie", "popular")).rejects.toBeInstanceOf(TmdbError);

    fetchMock.mockResolvedValueOnce(json({ unexpected: true }));
    await expect(getCollection("movie", "popular")).rejects.toMatchObject({ code: "invalid_response" });
  });

  it("maps timeouts", async () => {
    vi.spyOn(AbortSignal, "timeout").mockReturnValue(AbortSignal.abort());
    fetchMock.mockRejectedValue(new DOMException("timeout", "TimeoutError"));
    await expect(getCollection("movie", "popular")).rejects.toMatchObject({ code: "timeout" });
  });

  it("returns null for missing details", async () => {
    fetchMock.mockResolvedValue(json({}, 404));
    await expect(getDetails("tv", 99)).resolves.toBeNull();
    expect(lastRequest().url.searchParams.get("append_to_response")).toBe(
      "aggregate_credits,credits,videos,recommendations,external_ids",
    );
  });

  it("loads collection, season and person details", async () => {
    fetchMock.mockResolvedValueOnce(
      json({
        id: 726871,
        name: "Duna",
        overview: "",
        poster_path: null,
        backdrop_path: null,
        parts: [],
      }),
    );
    await expect(getMovieCollection(726871)).resolves.toMatchObject({ id: 726871, name: "Duna" });
    expect(lastRequest().url.pathname).toBe("/3/collection/726871");

    fetchMock.mockResolvedValueOnce(
      json({
        name: "Temporada 1",
        overview: "",
        poster_path: null,
        air_date: "2017-12-01",
        season_number: 1,
        vote_average: 0,
        vote_count: 0,
        episodes: [],
        aggregate_credits: { cast: [] },
      }),
    );
    await expect(getSeasonDetails(70523, 1)).resolves.toMatchObject({ seriesId: 70523, number: 1 });
    expect(lastRequest().url.pathname).toBe("/3/tv/70523/season/1");
    expect(lastRequest().url.searchParams.get("append_to_response")).toBe("aggregate_credits");

    fetchMock.mockResolvedValueOnce(
      json({
        id: 31,
        name: "Timothée",
        biography: "",
        combined_credits: { cast: [], crew: [] },
      }),
    );
    await expect(getPersonDetails(31)).resolves.toMatchObject({ id: 31, name: "Timothée" });
    expect(lastRequest().url.pathname).toBe("/3/person/31");
    expect(lastRequest().url.searchParams.get("append_to_response")).toBe(
      "combined_credits,external_ids",
    );

    fetchMock.mockResolvedValueOnce(json(emptyPage));
    await getPeople("", 2);
    expect(lastRequest().url.pathname).toBe("/3/person/popular");
    expect(lastRequest().url.searchParams.get("page")).toBe("2");

    fetchMock.mockResolvedValueOnce(json(emptyPage));
    await getPeople("ana", 1);
    expect(lastRequest().url.pathname).toBe("/3/search/person");
    expect(lastRequest().url.searchParams.get("query")).toBe("ana");
    expect(lastRequest().url.searchParams.get("include_adult")).toBe("false");

    fetchMock.mockResolvedValue(json({}, 404));
    await expect(getMovieCollection(1)).resolves.toBeNull();
    await expect(getSeasonDetails(1, 1)).resolves.toBeNull();
    await expect(getPersonDetails(1)).resolves.toBeNull();
  });
});
