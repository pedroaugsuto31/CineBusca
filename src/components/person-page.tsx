import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { loadTmdb } from "@/lib/load";
import { personHref } from "@/lib/media";
import {
  parseNamedPage,
  parsePositiveInt,
  type RawSearchParams,
} from "@/lib/search-params";
import { getPersonDetails } from "@/lib/tmdb";
import { PersonDetails } from "./person-details";
import { SetupNotice, TmdbErrorState } from "./states";

type Params = Promise<{ id: string }>;

export async function personMetadata(params: Params): Promise<Metadata> {
  const id = parsePositiveInt((await params).id);
  if (!id) return { title: "Página não encontrada" };

  const result = await loadTmdb(() => getPersonDetails(id));
  if (result.status !== "ok") return { title: "Pessoa" };
  if (!result.data) return { title: "Página não encontrada" };

  return {
    title: result.data.name,
    description: result.data.biography.slice(0, 160) || undefined,
  };
}

export async function PersonPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: Promise<RawSearchParams>;
}) {
  const id = parsePositiveInt((await params).id);
  if (!id) notFound();

  const query = await searchParams;
  const actingPage = parseNamedPage(query, "atuacao");
  const crewPage = parseNamedPage(query, "equipe");

  const result = await loadTmdb(() => getPersonDetails(id));
  if (result.status === "setup") return <SetupNotice config={result.config} />;
  if (result.status === "error") {
    return <TmdbErrorState code={result.code} retryHref={personHref(id)} />;
  }
  if (!result.data) notFound();

  return <PersonDetails details={result.data} actingPage={actingPage} crewPage={crewPage} />;
}
