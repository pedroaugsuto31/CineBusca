import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { loadTmdb } from "@/lib/load";
import { seasonHref } from "@/lib/media";
import { parsePositiveInt } from "@/lib/search-params";
import { getDetails, getSeasonDetails } from "@/lib/tmdb";
import { SeasonDetails } from "./season-details";
import { SetupNotice, TmdbErrorState } from "./states";

type Params = Promise<{ id: string; season: string }>;

function parseSeasonParams(params: { id: string; season: string }) {
  const seriesId = parsePositiveInt(params.id);
  const seasonNumber = parsePositiveInt(params.season);
  if (!seriesId || !seasonNumber) return null;
  return { seriesId, seasonNumber };
}

export async function seasonMetadata(params: Params): Promise<Metadata> {
  const parsed = parseSeasonParams(await params);
  if (!parsed) return { title: "Página não encontrada" };

  const result = await loadTmdb(async () => {
    const [series, season] = await Promise.all([
      getDetails("tv", parsed.seriesId),
      getSeasonDetails(parsed.seriesId, parsed.seasonNumber),
    ]);
    return { series, season };
  });
  if (result.status !== "ok") return { title: "Temporada" };
  if (!result.data.series || !result.data.season) return { title: "Página não encontrada" };

  return {
    title: `${result.data.season.name} · ${result.data.series.title}`,
    description: result.data.season.overview.slice(0, 160) || undefined,
  };
}

export async function SeasonPage({ params }: { params: Params }) {
  const parsed = parseSeasonParams(await params);
  if (!parsed) notFound();

  const result = await loadTmdb(async () => {
    const [series, season] = await Promise.all([
      getDetails("tv", parsed.seriesId),
      getSeasonDetails(parsed.seriesId, parsed.seasonNumber),
    ]);
    return { series, season };
  });
  if (result.status === "setup") return <SetupNotice config={result.config} />;
  if (result.status === "error") {
    return (
      <TmdbErrorState
        code={result.code}
        retryHref={seasonHref(parsed.seriesId, parsed.seasonNumber)}
      />
    );
  }
  if (!result.data.series || !result.data.season) notFound();

  return (
    <SeasonDetails
      details={result.data.season}
      seriesTitle={result.data.series.title}
      seasons={result.data.series.seasons}
    />
  );
}
