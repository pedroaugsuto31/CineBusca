import "server-only";
import { io } from "next/cache";
import { getTmdbConfig, type TmdbConfig } from "./env";
import { TmdbError, type TmdbErrorCode } from "./tmdb";

export type LoadResult<T> =
  | { status: "ok"; data: T }
  | { status: "setup"; config: Exclude<TmdbConfig, { status: "configured" }> }
  | { status: "error"; code: TmdbErrorCode };

/** Runs a TMDB-backed loader at request time and maps expected failures. */
export async function loadTmdb<T>(loader: () => Promise<T>): Promise<LoadResult<T>> {
  await io();
  const config = getTmdbConfig();
  if (config.status !== "configured") return { status: "setup", config };

  try {
    return { status: "ok", data: await loader() };
  } catch (error) {
    if (error instanceof TmdbError) return { status: "error", code: error.code };
    throw error;
  }
}
