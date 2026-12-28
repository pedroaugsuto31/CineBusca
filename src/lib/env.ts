import "server-only";
import { z } from "zod";

export type TmdbCredential =
  | { kind: "token"; value: string }
  | { kind: "apiKey"; value: string };

export type TmdbConfig =
  | { status: "configured"; credential: TmdbCredential }
  | { status: "missing" }
  | { status: "invalid"; variable: "TMDB_ACCESS_TOKEN" | "TMDB_API_KEY" };

const credentialSchema = z
  .string()
  .trim()
  .min(16)
  .max(2048)
  .regex(/^[A-Za-z0-9._-]+$/);

type EnvSource = {
  TMDB_ACCESS_TOKEN?: string;
  TMDB_API_KEY?: string;
};

function readProcessEnv(): EnvSource {
  return {
    TMDB_ACCESS_TOKEN: process.env.TMDB_ACCESS_TOKEN,
    TMDB_API_KEY: process.env.TMDB_API_KEY,
  };
}

export function getTmdbConfig(source: EnvSource = readProcessEnv()): TmdbConfig {
  const candidates = [
    { variable: "TMDB_ACCESS_TOKEN", kind: "token", raw: source.TMDB_ACCESS_TOKEN },
    { variable: "TMDB_API_KEY", kind: "apiKey", raw: source.TMDB_API_KEY },
  ] as const;

  for (const { variable, kind, raw } of candidates) {
    if (!raw?.trim()) continue;
    const parsed = credentialSchema.safeParse(raw);
    if (!parsed.success) return { status: "invalid", variable };
    return { status: "configured", credential: { kind, value: parsed.data } };
  }

  return { status: "missing" };
}
