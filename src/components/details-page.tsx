import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { loadTmdb } from "@/lib/load";
import { MEDIA_META, mediaHref } from "@/lib/media";
import { parsePositiveInt } from "@/lib/search-params";
import { getDetails, getMovieCollection, TmdbError } from "@/lib/tmdb";
import type { MediaSummary, MediaType } from "@/lib/tmdb-types";
import { MediaDetails } from "./media-details";
import { SetupNotice, TmdbErrorState } from "./states";

type Params = Promise<{ id: string }>;

async function loadMovieCollectionParts(
  collectionId: number,
  movieId: number,
): Promise<MediaSummary[]> {
  try {
    const collection = await getMovieCollection(collectionId);
    return (collection?.parts ?? []).filter((part) => part.id !== movieId);
  } catch (error) {
    if (error instanceof TmdbError) return [];
    throw error;
  }
}

export async function detailsMetadata(type: MediaType, params: Params): Promise<Metadata> {
  const id = parsePositiveInt((await params).id);
  if (!id) return { title: "Página não encontrada" };

  const result = await loadTmdb(() => getDetails(type, id));
  if (result.status !== "ok") return { title: MEDIA_META[type].label };
  if (!result.data) return { title: "Página não encontrada" };

  return {
    title: result.data.title,
    description: result.data.overview.slice(0, 160) || undefined,
  };
}

export async function DetailsPage({ type, params }: { type: MediaType; params: Params }) {
  const id = parsePositiveInt((await params).id);
  if (!id) notFound();

  const result = await loadTmdb(async () => {
    const details = await getDetails(type, id);
    if (!details) return { details: null, collectionParts: [] as MediaSummary[] };
    const collectionParts =
      type === "movie" && details.collection
        ? await loadMovieCollectionParts(details.collection.id, details.id)
        : [];
    return { details, collectionParts };
  });
  if (result.status === "setup") return <SetupNotice config={result.config} />;
  if (result.status === "error") {
    return <TmdbErrorState code={result.code} retryHref={mediaHref({ type, id })} />;
  }
  if (!result.data.details) notFound();

  return <MediaDetails details={result.data.details} collectionParts={result.data.collectionParts} />;
}
