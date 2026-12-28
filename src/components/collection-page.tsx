import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { loadTmdb } from "@/lib/load";
import { collectionHref } from "@/lib/media";
import { parsePositiveInt } from "@/lib/search-params";
import { getMovieCollection } from "@/lib/tmdb";
import { CollectionDetails } from "./collection-details";
import { SetupNotice, TmdbErrorState } from "./states";

type Params = Promise<{ id: string }>;

export async function collectionMetadata(params: Params): Promise<Metadata> {
  const id = parsePositiveInt((await params).id);
  if (!id) return { title: "Página não encontrada" };

  const result = await loadTmdb(() => getMovieCollection(id));
  if (result.status !== "ok") return { title: "Coleção" };
  if (!result.data) return { title: "Página não encontrada" };

  return {
    title: result.data.name,
    description: result.data.overview.slice(0, 160) || undefined,
  };
}

export async function CollectionPage({ params }: { params: Params }) {
  const id = parsePositiveInt((await params).id);
  if (!id) notFound();

  const result = await loadTmdb(() => getMovieCollection(id));
  if (result.status === "setup") return <SetupNotice config={result.config} />;
  if (result.status === "error") {
    return <TmdbErrorState code={result.code} retryHref={collectionHref(id)} />;
  }
  if (!result.data) notFound();

  return <CollectionDetails collection={result.data} />;
}
