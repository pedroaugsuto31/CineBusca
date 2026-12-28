import { describe, expect, it } from "vitest";
import {
  buildCatalogHref,
  DEFAULT_SORT,
  listCatalogYears,
  MAX_CATALOG_YEAR,
  maxCatalogYear,
  MIN_CATALOG_YEAR,
  parseCatalogDate,
  buildCreditsHref,
  buildPeopleHref,
  buildPersonDetailsHref,
  parseCatalogFilters,
  parseNamedPage,
  parsePositiveInt,
  parseQuery,
} from "./search-params";

const defaults = {
  query: "",
  genre: null,
  status: null,
  from: null,
  to: null,
  year: null,
  dateMode: "release" as const,
  cert: null,
  sort: DEFAULT_SORT,
  adult: "hide" as const,
  page: 1,
};

describe("search params", () => {
  it("uses defaults when params are absent", () => {
    expect(parseCatalogFilters({}, "movie")).toEqual(defaults);
  });

  it("reads valid filters", () => {
    expect(
      parseCatalogFilters(
        { genre: "28", status: "released", from: "2024-01-01", to: "2024-12-31", cert: "14", sort: "rating", page: "3" },
        "movie",
      ),
    ).toEqual({
      ...defaults,
      genre: 28,
      status: "released",
      from: "2024-01-01",
      to: "2024-12-31",
      cert: "14",
      sort: "vote_average.desc",
      page: 3,
    });
    expect(parseCatalogFilters({ status: "ended", year: "2011", date: "episode" }, "tv")).toEqual({
      ...defaults,
      status: "ended",
      year: 2011,
      dateMode: "episode",
    });
  });

  it("maps legacy sort aliases and keeps year as a year filter", () => {
    expect(parseCatalogFilters({ year: "2024", sort: "recent" }, "movie")).toMatchObject({
      year: 2024,
      from: null,
      to: null,
      sort: "date.desc",
    });
    expect(parseCatalogFilters({ sort: "popular" }, "tv").sort).toBe("popularity.desc");
    expect(parseCatalogFilters({ sort: "title.asc" }, "movie").sort).toBe("title.asc");
  });

  it("prefers a date range when year is also present", () => {
    expect(parseCatalogFilters({ year: "2024", from: "2020-06-01" }, "movie")).toMatchObject({
      year: null,
      from: "2020-06-01",
      to: null,
    });
    expect(parseCatalogFilters({ year: "2024", to: "2018-03-15" }, "tv")).toMatchObject({
      year: null,
      from: null,
      to: "2018-03-15",
    });
  });

  it("lists catalog years down to the minimum", () => {
    expect(maxCatalogYear(new Date("2026-12-28T00:00:00Z"))).toBe(2028);
    expect(listCatalogYears(1902)).toEqual([1902, 1901, MIN_CATALOG_YEAR]);
  });

  it("ignores invalid values", () => {
    expect(
      parseCatalogFilters(
        { genre: "abc", status: "ended", from: "2024-02-31", to: "nope", cert: "PG-13", sort: "random", page: "999" },
        "movie",
      ),
    ).toEqual(defaults);
    expect(parseCatalogFilters({ status: "released", year: String(MAX_CATALOG_YEAR + 1) }, "tv")).toMatchObject({
      status: null,
      year: null,
      from: null,
      to: null,
    });
    expect(parseCatalogFilters({ from: "2024-12-31", to: "2024-01-01" }, "movie")).toMatchObject({
      from: null,
      to: null,
    });
    expect(parseCatalogFilters({ date: "episode" }, "movie").dateMode).toBe("release");
  });

  it("keeps a one-sided date range", () => {
    expect(parseCatalogFilters({ from: "2020-06-01" }, "tv")).toMatchObject({
      from: "2020-06-01",
      to: null,
    });
    expect(parseCatalogFilters({ to: "2018-03-15" }, "movie")).toMatchObject({
      from: null,
      to: "2018-03-15",
    });
  });

  it("drops catalog filters during a search", () => {
    expect(
      parseCatalogFilters(
        { q: "  dune   part ", genre: "28", status: "released", year: "2021", cert: "12", sort: "recent" },
        "movie",
      ),
    ).toEqual({
      ...defaults,
      query: "dune part",
    });
  });

  it("keeps the adult filter during a search", () => {
    expect(parseCatalogFilters({ q: "dune", adult: "only", genre: "28" }, "movie")).toMatchObject({
      query: "dune",
      genre: null,
      adult: "only",
    });
    expect(parseCatalogFilters({ adult: "include" }, "tv").adult).toBe("include");
    expect(parseCatalogFilters({ adult: "nope" }, "movie").adult).toBe("hide");
  });

  it("limits query length and takes the first repeated value", () => {
    expect(parseQuery({ q: "a".repeat(300) })).toHaveLength(100);
    expect(parseQuery({ q: ["one", "two"] })).toBe("one");
  });

  it("validates positive integers", () => {
    expect(parsePositiveInt("42")).toBe(42);
    expect(parsePositiveInt("0")).toBeNull();
    expect(parsePositiveInt("-1")).toBeNull();
    expect(parsePositiveInt("1e3")).toBeNull();
  });

  it("validates catalog dates", () => {
    expect(parseCatalogDate("2024-02-29")).toBe("2024-02-29");
    expect(parseCatalogDate("2023-02-29")).toBeNull();
    expect(parseCatalogDate("1899-12-31")).toBeNull();
  });

  it("builds compact hrefs", () => {
    expect(buildCatalogHref("/filmes", { sort: DEFAULT_SORT, page: 1 })).toBe("/filmes");
    expect(
      buildCatalogHref("/filmes", {
        genre: 18,
        status: "upcoming",
        from: "2027-01-01",
        to: "2027-12-31",
        cert: "12",
        sort: "date.desc",
        page: 2,
      }),
    ).toBe("/filmes?genre=18&status=upcoming&from=2027-01-01&to=2027-12-31&cert=12&sort=date.desc&page=2");
    expect(
      buildCatalogHref("/series", {
        from: "2020-01-01",
        to: "2024-12-31",
        dateMode: "episode",
        cert: "14",
        sort: "vote_average.desc",
      }),
    ).toBe("/series?from=2020-01-01&to=2024-12-31&date=episode&cert=14&sort=vote_average.desc");
    expect(buildCatalogHref("/filmes", { year: 2024, sort: DEFAULT_SORT })).toBe("/filmes?year=2024");
    expect(buildCatalogHref("/series", { year: 2020, dateMode: "episode" })).toBe("/series?year=2020&date=episode");
    expect(buildCatalogHref("/filmes", { year: 2024, from: "2020-01-01" })).toBe("/filmes?from=2020-01-01");
    expect(buildCatalogHref("/", { query: "star wars", genre: 18 })).toBe("/?q=star+wars");
    expect(buildCatalogHref("/filmes", { adult: "include", page: 2 })).toBe("/filmes?adult=include&page=2");
    expect(buildCatalogHref("/", { query: "duna", adult: "only" })).toBe("/?q=duna&adult=only");
  });

  it("builds people and credit hrefs", () => {
    expect(buildPeopleHref("", 1)).toBe("/pessoas");
    expect(buildPeopleHref("ana", 2)).toBe("/pessoas?q=ana&page=2");
    expect(buildPersonDetailsHref(31)).toBe("/pessoas/31");
    expect(buildPersonDetailsHref(31, 2, 3)).toBe("/pessoas/31?atuacao=2&equipe=3");
    expect(buildCreditsHref("/filmes/1/elenco", 1)).toBe("/filmes/1/elenco");
    expect(buildCreditsHref("/filmes/1/elenco", 2)).toBe("/filmes/1/elenco?page=2");
    expect(parseNamedPage({ atuacao: "3" }, "atuacao")).toBe(3);
    expect(parseNamedPage({ atuacao: "0" }, "atuacao")).toBe(1);
  });
});
