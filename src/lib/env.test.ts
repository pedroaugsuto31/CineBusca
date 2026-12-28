import { describe, expect, it } from "vitest";
import { getTmdbConfig } from "./env";

const TOKEN = "eyJhbGciOiJIUzI1NiJ9.payload.signature";
const KEY = "0123456789abcdef0123456789abcdef";

describe("getTmdbConfig", () => {
  it("reports missing credentials", () => {
    expect(getTmdbConfig({})).toEqual({ status: "missing" });
    expect(getTmdbConfig({ TMDB_ACCESS_TOKEN: "  ", TMDB_API_KEY: "" })).toEqual({ status: "missing" });
  });

  it("prefers the access token", () => {
    expect(getTmdbConfig({ TMDB_ACCESS_TOKEN: ` ${TOKEN} `, TMDB_API_KEY: KEY })).toEqual({
      status: "configured",
      credential: { kind: "token", value: TOKEN },
    });
  });

  it("falls back to the API key", () => {
    expect(getTmdbConfig({ TMDB_API_KEY: KEY })).toEqual({
      status: "configured",
      credential: { kind: "apiKey", value: KEY },
    });
  });

  it("flags malformed credentials", () => {
    expect(getTmdbConfig({ TMDB_ACCESS_TOKEN: "Bearer abc" })).toEqual({
      status: "invalid",
      variable: "TMDB_ACCESS_TOKEN",
    });
  });
});
