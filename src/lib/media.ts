import type { MediaSummary, MediaType } from "./tmdb-types";

export const MEDIA_META: Record<
  MediaType,
  { basePath: string; label: string; plural: string; description: string }
> = {
  movie: {
    basePath: "/filmes",
    label: "Filme",
    plural: "Filmes",
    description: "Explore o catálogo, filtre por gênero, status, datas e classificação e encontre o próximo filme.",
  },
  tv: {
    basePath: "/series",
    label: "Série",
    plural: "Séries",
    description: "Descubra séries em destaque, filtre por status, datas e classificação e acompanhe temporadas e elenco.",
  },
};

export function mediaHref(item: Pick<MediaSummary, "id" | "type">): string {
  return `${MEDIA_META[item.type].basePath}/${item.id}`;
}

export function collectionHref(id: number): string {
  return `/colecoes/${id}`;
}

export function personHref(id: number): string {
  return `/pessoas/${id}`;
}

export function seasonHref(seriesId: number, seasonNumber: number): string {
  return `/series/${seriesId}/temporada/${seasonNumber}`;
}

export function castHref(item: Pick<MediaSummary, "id" | "type">): string {
  return `${mediaHref(item)}/elenco`;
}

export function crewHref(item: Pick<MediaSummary, "id" | "type">): string {
  return `${mediaHref(item)}/equipe`;
}

export function seasonCastHref(seriesId: number, seasonNumber: number): string {
  return `${seasonHref(seriesId, seasonNumber)}/elenco`;
}

type ImageSize = "w185" | "w300" | "w342" | "w500" | "w780" | "w1280" | "original";

export function imageUrl(path: string, size: ImageSize): string {
  return `https://image.tmdb.org/t/p/${size}${path}`;
}

export function formatRating(rating: number): string {
  return rating.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}

export function formatNumber(value: number): string {
  return value.toLocaleString("pt-BR");
}

export function formatRuntime(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (hours === 0) return `${rest} min`;
  return rest === 0 ? `${hours}h` : `${hours}h ${rest}min`;
}

export function formatRuntimeList(values: number[]): string | null {
  const unique = [...new Set(values.filter((value) => value > 0))];
  return unique.length > 0 ? unique.map(formatRuntime).join(" · ") : null;
}

export function formatEpisodeCode(seasonNumber: number, episodeNumber: number): string {
  return `T${seasonNumber}E${episodeNumber}`;
}

export function imdbTitleUrl(imdbId: string): string {
  return `https://www.imdb.com/title/${imdbId}/`;
}

export function imdbPersonUrl(imdbId: string): string {
  return `https://www.imdb.com/name/${imdbId}/`;
}

const DEPARTMENT_LABELS: Record<string, string> = {
  Acting: "Atuação",
  Directing: "Direção",
  Writing: "Roteiro",
  Production: "Produção",
  Camera: "Fotografia",
  Editing: "Montagem",
  Sound: "Som",
  Art: "Arte",
  "Costume & Make-Up": "Figurino e maquiagem",
  "Visual Effects": "Efeitos visuais",
  Lighting: "Iluminação",
  Crew: "Equipe",
  Creator: "Criação",
};

export function departmentLabel(department: string): string {
  return DEPARTMENT_LABELS[department] ?? department;
}

const JOB_LABELS: Record<string, string> = {
  Director: "Direção",
  Writer: "Roteiro",
  Screenplay: "Roteiro",
  Story: "História",
  Novel: "Romance",
  Teleplay: "Roteiro",
  Screenstory: "História",
  Adaptation: "Adaptação",
  Creator: "Criação",
  Producer: "Produção",
  "Executive Producer": "Produção executiva",
};

export function jobLabel(job: string): string {
  return JOB_LABELS[job] ?? job;
}

export function jobListLabel(jobs: string): string {
  return jobs
    .split(", ")
    .filter(Boolean)
    .map(jobLabel)
    .join(", ");
}

export function formatDate(date: string): string {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("pt-BR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function pluralize(count: number, singular: string, plural: string): string {
  return `${formatNumber(count)} ${count === 1 ? singular : plural}`;
}
