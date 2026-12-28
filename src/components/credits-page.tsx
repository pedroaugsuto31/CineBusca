import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { loadTmdb } from "@/lib/load";
import {
  castHref,
  crewHref,
  mediaHref,
  pluralize,
  seasonCastHref,
  seasonHref,
} from "@/lib/media";
import { paginateItems } from "@/lib/paginate";
import {
  buildCreditsHref,
  parsePage,
  parsePositiveInt,
  type RawSearchParams,
} from "@/lib/search-params";
import { getDetails, getSeasonDetails } from "@/lib/tmdb";
import type { CastMember, CrewMember, MediaType } from "@/lib/tmdb-types";
import { CastCard } from "./cast-list";
import { CrewCard } from "./crew-list";
import { ChevronLeftIcon } from "./icons";
import { GRID_CLASS } from "./media-grid";
import { Pagination } from "./pagination";
import { EmptyState, SetupNotice, TmdbErrorState } from "./states";

type MediaParams = Promise<{ id: string }>;
type SeasonParams = Promise<{ id: string; season: string }>;

function CreditsHeader({
  backHref,
  backLabel,
  title,
  countLabel,
}: {
  backHref: string;
  backLabel: string;
  title: string;
  countLabel: string;
}) {
  return (
    <header className="mb-8">
      <Link
        href={backHref}
        className="inline-flex items-center gap-1 rounded-md text-sm text-muted transition-colors hover:text-fg"
      >
        <ChevronLeftIcon className="size-4" />
        {backLabel}
      </Link>
      <h1 className="mt-4 font-display text-4xl font-semibold tracking-tight sm:text-5xl">{title}</h1>
      <p className="mt-3 text-sm text-muted" role="status">
        {countLabel}
      </p>
    </header>
  );
}

function CastGrid({ cast }: { cast: CastMember[] }) {
  return (
    <ul className={`${GRID_CLASS} animate-fade-up`}>
      {cast.map((member) => (
        <li key={member.id}>
          <CastCard member={member} />
        </li>
      ))}
    </ul>
  );
}

function CrewGrid({ crew }: { crew: CrewMember[] }) {
  return (
    <ul className={`${GRID_CLASS} animate-fade-up`}>
      {crew.map((member) => (
        <li key={member.id ?? member.name}>
          <CrewCard member={member} translateJobs />
        </li>
      ))}
    </ul>
  );
}

export async function mediaCreditsMetadata(
  type: MediaType,
  kind: "cast" | "crew",
  params: MediaParams,
): Promise<Metadata> {
  const id = parsePositiveInt((await params).id);
  if (!id) return { title: "Página não encontrada" };
  const result = await loadTmdb(() => getDetails(type, id));
  if (result.status !== "ok" || !result.data) return { title: kind === "cast" ? "Elenco" : "Equipe" };
  return { title: `${kind === "cast" ? "Elenco" : "Equipe"} · ${result.data.title}` };
}

export async function MediaCreditsPage({
  type,
  kind,
  params,
  searchParams,
}: {
  type: MediaType;
  kind: "cast" | "crew";
  params: MediaParams;
  searchParams: Promise<RawSearchParams>;
}) {
  const id = parsePositiveInt((await params).id);
  if (!id) notFound();

  const page = parsePage(await searchParams);
  const detailsHref = mediaHref({ type, id });
  const creditsHref = kind === "cast" ? castHref({ type, id }) : crewHref({ type, id });

  const result = await loadTmdb(() => getDetails(type, id));
  if (result.status === "setup") return <SetupNotice config={result.config} />;
  if (result.status === "error") {
    return <TmdbErrorState code={result.code} retryHref={buildCreditsHref(creditsHref, page)} />;
  }
  if (!result.data) notFound();

  const details = result.data;

  if (kind === "cast") {
    const paged = paginateItems(details.cast, page);
    return (
      <div className="container-page pt-10 sm:pt-14">
        <CreditsHeader
          backHref={detailsHref}
          backLabel={details.title}
          title="Elenco"
          countLabel={pluralize(paged.totalResults, "pessoa no elenco", "pessoas no elenco")}
        />
        {paged.items.length > 0 ? (
          <>
            <CastGrid cast={paged.items} />
            <Pagination
              page={paged.page}
              totalPages={paged.totalPages}
              hrefFor={(target) => buildCreditsHref(creditsHref, target)}
            />
          </>
        ) : (
          <EmptyState
            title="Elenco indisponível"
            description="Não há créditos para exibir neste título."
            resetHref={detailsHref}
            resetLabel="Voltar aos detalhes"
          />
        )}
      </div>
    );
  }

  const paged = paginateItems(details.allCrew, page);
  return (
    <div className="container-page pt-10 sm:pt-14">
      <CreditsHeader
        backHref={detailsHref}
        backLabel={details.title}
        title="Equipe"
        countLabel={pluralize(paged.totalResults, "pessoa na equipe", "pessoas na equipe")}
      />
      {paged.items.length > 0 ? (
        <>
          <CrewGrid crew={paged.items} />
          <Pagination
            page={paged.page}
            totalPages={paged.totalPages}
            hrefFor={(target) => buildCreditsHref(creditsHref, target)}
          />
        </>
      ) : (
        <EmptyState
          title="Equipe indisponível"
          description="Não há créditos para exibir neste título."
          resetHref={detailsHref}
          resetLabel="Voltar aos detalhes"
        />
      )}
    </div>
  );
}

function parseSeasonParams(params: { id: string; season: string }) {
  const seriesId = parsePositiveInt(params.id);
  const seasonNumber = parsePositiveInt(params.season);
  if (!seriesId || !seasonNumber) return null;
  return { seriesId, seasonNumber };
}

export async function seasonCastMetadata(params: SeasonParams): Promise<Metadata> {
  const parsed = parseSeasonParams(await params);
  if (!parsed) return { title: "Página não encontrada" };

  const result = await loadTmdb(async () => {
    const [series, season] = await Promise.all([
      getDetails("tv", parsed.seriesId),
      getSeasonDetails(parsed.seriesId, parsed.seasonNumber),
    ]);
    return { series, season };
  });
  if (result.status !== "ok" || !result.data.series || !result.data.season) return { title: "Elenco" };
  return { title: `Elenco · ${result.data.season.name} · ${result.data.series.title}` };
}

export async function SeasonCastPage({
  params,
  searchParams,
}: {
  params: SeasonParams;
  searchParams: Promise<RawSearchParams>;
}) {
  const parsed = parseSeasonParams(await params);
  if (!parsed) notFound();

  const page = parsePage(await searchParams);
  const detailsHref = seasonHref(parsed.seriesId, parsed.seasonNumber);
  const creditsHref = seasonCastHref(parsed.seriesId, parsed.seasonNumber);

  const result = await loadTmdb(async () => {
    const [series, season] = await Promise.all([
      getDetails("tv", parsed.seriesId),
      getSeasonDetails(parsed.seriesId, parsed.seasonNumber),
    ]);
    return { series, season };
  });
  if (result.status === "setup") return <SetupNotice config={result.config} />;
  if (result.status === "error") {
    return <TmdbErrorState code={result.code} retryHref={buildCreditsHref(creditsHref, page)} />;
  }
  if (!result.data.series || !result.data.season) notFound();

  const paged = paginateItems(result.data.season.cast, page);

  return (
    <div className="container-page pt-10 sm:pt-14">
      <CreditsHeader
        backHref={detailsHref}
        backLabel={result.data.season.name}
        title="Elenco"
        countLabel={pluralize(paged.totalResults, "pessoa no elenco", "pessoas no elenco")}
      />
      {paged.items.length > 0 ? (
        <>
          <CastGrid cast={paged.items} />
          <Pagination
            page={paged.page}
            totalPages={paged.totalPages}
            hrefFor={(target) => buildCreditsHref(creditsHref, target)}
          />
        </>
      ) : (
        <EmptyState
          title="Elenco indisponível"
          description="Não há créditos para exibir nesta temporada."
          resetHref={detailsHref}
          resetLabel="Voltar à temporada"
        />
      )}
    </div>
  );
}
