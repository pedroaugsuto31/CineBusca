import { z } from "zod";

export type MediaType = "movie" | "tv";

export type Genre = { id: number; name: string };

export type MediaSummary = {
  id: number;
  type: MediaType;
  title: string;
  overview: string;
  posterPath: string | null;
  backdropPath: string | null;
  year: number | null;
  rating: number | null;
  adult: boolean;
};

export type MediaPage = {
  page: number;
  totalPages: number;
  totalResults: number;
  items: MediaSummary[];
};

export type PersonSummary = {
  id: number;
  name: string;
  profilePath: string | null;
  department: string | null;
  knownFor: string[];
  adult: boolean;
};

export type PersonPage = {
  page: number;
  totalPages: number;
  totalResults: number;
  items: PersonSummary[];
};

export type CastMember = {
  id: number;
  name: string;
  character: string;
  profilePath: string | null;
  episodeCount: number | null;
};

export type CreditPerson = {
  id: number | null;
  name: string;
};

export type CrewMember = {
  id: number | null;
  name: string;
  profilePath: string | null;
  jobs: string[];
};

export type MovieCollectionRef = {
  id: number;
  name: string;
  posterPath: string | null;
  backdropPath: string | null;
};

export type Trailer = { key: string; name: string };

export type Season = {
  id: number;
  number: number;
  name: string;
  episodeCount: number;
  year: number | null;
  posterPath: string | null;
};

export type EpisodePreview = {
  name: string;
  seasonNumber: number;
  episodeNumber: number;
  airDate: string | null;
};

export type MediaDetails = MediaSummary & {
  originalTitle: string;
  tagline: string;
  releaseDate: string | null;
  voteCount: number;
  genres: Genre[];
  status: string | null;
  runtime: number | null;
  seasonCount: number | null;
  episodeCount: number | null;
  creators: CreditPerson[];
  writers: CreditPerson[];
  crew: CrewMember[];
  allCrew: CrewMember[];
  seasons: Season[];
  cast: CastMember[];
  trailer: Trailer | null;
  recommendations: MediaSummary[];
  imdbId: string | null;
  homepage: string | null;
  collection: MovieCollectionRef | null;
  lastAirDate: string | null;
  inProduction: boolean | null;
  episodeRuntimes: number[];
  lastEpisode: EpisodePreview | null;
  nextEpisode: EpisodePreview | null;
};

export type MovieCollection = {
  id: number;
  name: string;
  overview: string;
  posterPath: string | null;
  backdropPath: string | null;
  parts: MediaSummary[];
};

export type SeasonEpisode = {
  id: number;
  name: string;
  episodeNumber: number;
  overview: string;
  airDate: string | null;
  runtime: number | null;
  rating: number | null;
  stillPath: string | null;
  directors: CreditPerson[];
  writers: CreditPerson[];
};

export type SeasonDetails = {
  seriesId: number;
  number: number;
  name: string;
  overview: string;
  posterPath: string | null;
  airDate: string | null;
  year: number | null;
  rating: number | null;
  voteCount: number;
  episodeCount: number;
  cast: CastMember[];
  episodes: SeasonEpisode[];
};

export type PersonCredit = {
  id: number;
  type: MediaType;
  title: string;
  posterPath: string | null;
  year: number | null;
  rating: number | null;
  role: string;
};

export type PersonDetails = {
  id: number;
  name: string;
  biography: string;
  birthday: string | null;
  deathday: string | null;
  placeOfBirth: string | null;
  profilePath: string | null;
  department: string | null;
  imdbId: string | null;
  acting: PersonCredit[];
  crew: PersonCredit[];
};

/** TMDB only serves the first 500 pages of any listing. */
export const TMDB_MAX_PAGE = 500;
export const CAST_PREVIEW_LIMIT = 16;
export const CREW_PREVIEW_LIMIT = 16;
export const CREDITS_PAGE_SIZE = 20;

const text = z
  .string()
  .nullish()
  .transform((value) => value?.trim() ?? "");

const imagePath = z
  .string()
  .nullish()
  .transform((value) => (value && /^\/[A-Za-z0-9._-]+$/.test(value) ? value : null));

const optionalNumber = z
  .number()
  .nullish()
  .transform((value) => value ?? null);

const genreSchema = z.object({ id: z.number().int(), name: z.string() });

const summarySchema = z.object({
  id: z.number().int().positive(),
  media_type: z.string().optional(),
  title: z.string().nullish(),
  name: z.string().nullish(),
  overview: text,
  poster_path: imagePath,
  backdrop_path: imagePath,
  release_date: z.string().nullish(),
  first_air_date: z.string().nullish(),
  vote_average: optionalNumber,
  vote_count: optionalNumber,
  adult: z.boolean().nullish(),
});

type RawSummary = z.infer<typeof summarySchema>;

function parseDate(value: string | null | undefined): string | null {
  return value && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : null;
}

function parseHttpUrl(value: string | null | undefined): string | null {
  if (!value) return null;
  try {
    const url = new URL(value.trim());
    return url.protocol === "http:" || url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}

function parseImdbId(...candidates: Array<string | null | undefined>): string | null {
  for (const value of candidates) {
    const id = value?.trim();
    if (id && /^tt\d+$/.test(id)) return id;
  }
  return null;
}

function parseEpisode(
  raw:
    | {
        name: string;
        season_number?: number | null;
        episode_number?: number | null;
        air_date?: string | null;
      }
    | null
    | undefined,
): EpisodePreview | null {
  if (!raw) return null;
  const seasonNumber = raw.season_number;
  const episodeNumber = raw.episode_number;
  if (!seasonNumber || !episodeNumber || seasonNumber < 1 || episodeNumber < 1) return null;
  return {
    name: raw.name || `Episódio ${episodeNumber}`,
    seasonNumber,
    episodeNumber,
    airDate: parseDate(raw.air_date),
  };
}

function parseYear(value: string | null | undefined): number | null {
  const date = parseDate(value);
  return date ? Number(date.slice(0, 4)) : null;
}

function toSummary(raw: RawSummary, type: MediaType): MediaSummary {
  const isMovie = type === "movie";
  const title = ((isMovie ? raw.title : raw.name) || raw.title || raw.name)?.trim();
  const hasVotes = (raw.vote_count ?? 0) > 0 && (raw.vote_average ?? 0) > 0;

  return {
    id: raw.id,
    type,
    title: title || "Sem título",
    overview: raw.overview,
    posterPath: raw.poster_path,
    backdropPath: raw.backdrop_path,
    year: parseYear(isMovie ? raw.release_date : raw.first_air_date),
    rating: hasVotes ? raw.vote_average : null,
    adult: raw.adult === true,
  };
}

function toSummaries(raws: RawSummary[], type: MediaType | "multi"): MediaSummary[] {
  const seen = new Set<string>();
  const items: MediaSummary[] = [];

  for (const raw of raws) {
    const resolved = type === "multi" ? raw.media_type : type;
    if (resolved !== "movie" && resolved !== "tv") continue;
    const key = `${resolved}-${raw.id}`;
    if (seen.has(key)) continue;
    seen.add(key);
    items.push(toSummary(raw, resolved));
  }

  return items;
}

const pageSchema = z.object({
  page: z.number().int().positive(),
  total_pages: z.number().int().nonnegative(),
  total_results: z.number().int().nonnegative(),
  results: z.array(summarySchema),
});

export function parseMediaPage(data: unknown, type: MediaType | "multi"): MediaPage {
  const raw = pageSchema.parse(data);
  return {
    page: raw.page,
    totalPages: Math.min(raw.total_pages, TMDB_MAX_PAGE),
    totalResults: raw.total_results,
    items: toSummaries(raw.results, type),
  };
}

const personListItemSchema = z.object({
  id: z.number().int().positive(),
  name: text,
  profile_path: imagePath,
  known_for_department: text,
  adult: z.boolean().nullish(),
  known_for: z
    .array(
      z.object({
        title: z.string().nullish(),
        name: z.string().nullish(),
      }),
    )
    .nullish(),
});

const personPageSchema = z.object({
  page: z.number().int().positive(),
  total_pages: z.number().int().nonnegative(),
  total_results: z.number().int().nonnegative(),
  results: z.array(personListItemSchema),
});

export function parsePersonPage(data: unknown): PersonPage {
  const raw = personPageSchema.parse(data);
  const seen = new Set<number>();
  const items: PersonSummary[] = [];

  for (const person of raw.results) {
    if (seen.has(person.id)) continue;
    seen.add(person.id);
    items.push({
      id: person.id,
      name: person.name || "Pessoa",
      profilePath: person.profile_path,
      department: person.known_for_department || null,
      knownFor: (person.known_for ?? [])
        .map((item) => (item.title || item.name)?.trim() ?? "")
        .filter(Boolean)
        .slice(0, 3),
      adult: person.adult === true,
    });
  }

  return {
    page: raw.page,
    totalPages: Math.min(raw.total_pages, TMDB_MAX_PAGE),
    totalResults: raw.total_results,
    items,
  };
}

const genresSchema = z.object({ genres: z.array(genreSchema) });

export function parseGenres(data: unknown): Genre[] {
  return genresSchema
    .parse(data)
    .genres.toSorted((a, b) => a.name.localeCompare(b.name, "pt-BR"));
}

const videoSchema = z.object({
  key: z.string(),
  name: text,
  site: z.string(),
  type: z.string(),
  official: z.boolean().nullish(),
  iso_639_1: z.string().nullish(),
});

function pickTrailer(videos: z.infer<typeof videoSchema>[]): Trailer | null {
  const candidates = videos.filter(
    (video) =>
      video.site === "YouTube" &&
      (video.type === "Trailer" || video.type === "Teaser") &&
      /^[A-Za-z0-9_-]{6,20}$/.test(video.key),
  );

  const score = (video: z.infer<typeof videoSchema>) =>
    (video.type === "Trailer" ? 4 : 0) +
    (video.iso_639_1 === "pt" ? 2 : 0) +
    (video.official ? 1 : 0);

  const best = candidates.toSorted((a, b) => score(b) - score(a))[0];
  return best ? { key: best.key, name: best.name || "Trailer" } : null;
}

const personSchema = z.object({
  id: z.number().int(),
  name: z.string(),
  profile_path: imagePath,
});

const aggregateCastSchema = z.array(
  personSchema.extend({
    roles: z.array(z.object({ character: text })).nullish(),
    total_episode_count: optionalNumber,
  }),
);

const aggregateCrewSchema = z.array(
  personSchema.extend({
    jobs: z.array(z.object({ job: text })).nullish(),
  }),
);

const episodeSchema = z.object({
  name: text,
  season_number: z.number().int().nullish(),
  episode_number: z.number().int().nullish(),
  air_date: z.string().nullish(),
  runtime: optionalNumber,
});

const commonDetails = {
  tagline: text,
  genres: z.array(genreSchema).nullish(),
  status: z.string().nullish(),
  homepage: z.string().nullish(),
  videos: z.object({ results: z.array(videoSchema) }).nullish(),
  recommendations: z.object({ results: z.array(summarySchema) }).nullish(),
  external_ids: z.object({ imdb_id: z.string().nullish() }).nullish(),
};

const crewCreditSchema = z.object({
  id: z.number().int().positive().nullish(),
  name: z.string(),
  job: z.string().nullish(),
  profile_path: imagePath,
});

const movieDetailsSchema = summarySchema.extend({
  ...commonDetails,
  original_title: text,
  runtime: optionalNumber,
  imdb_id: z.string().nullish(),
  belongs_to_collection: z
    .object({
      id: z.number().int().positive(),
      name: text,
      poster_path: imagePath,
      backdrop_path: imagePath,
    })
    .nullish(),
  credits: z
    .object({
      cast: z.array(personSchema.extend({ character: text })),
      crew: z.array(crewCreditSchema),
    })
    .nullish(),
});

const tvDetailsSchema = summarySchema.extend({
  ...commonDetails,
  original_name: text,
  last_air_date: z.string().nullish(),
  in_production: z.boolean().nullish(),
  episode_run_time: z.array(z.number()).nullish(),
  number_of_seasons: optionalNumber,
  number_of_episodes: optionalNumber,
  last_episode_to_air: episodeSchema.nullish(),
  next_episode_to_air: episodeSchema.nullish(),
  created_by: z
    .array(
      z.object({
        id: z.number().int().positive().nullish(),
        name: z.string(),
        profile_path: imagePath,
      }),
    )
    .nullish(),
  credits: z
    .object({
      crew: z.array(crewCreditSchema),
    })
    .nullish(),
  seasons: z
    .array(
      z.object({
        id: z.number().int(),
        season_number: z.number().int(),
        name: text,
        episode_count: optionalNumber,
        air_date: z.string().nullish(),
        poster_path: imagePath,
      }),
    )
    .nullish(),
  aggregate_credits: z
    .object({
      cast: aggregateCastSchema,
      crew: aggregateCrewSchema.nullish(),
    })
    .nullish(),
});

const STATUS_LABELS: Record<string, string> = {
  Released: "Lançado",
  "Returning Series": "Em exibição",
  Ended: "Finalizada",
  Canceled: "Cancelada",
  "In Production": "Em produção",
  "Post Production": "Em pós-produção",
  Planned: "Planejado",
  Rumored: "Em rumor",
  Pilot: "Piloto",
};

const RECOMMENDATION_LIMIT = 12;
const WRITER_JOBS = new Set([
  "Writer",
  "Screenplay",
  "Story",
  "Novel",
  "Teleplay",
  "Screenstory",
  "Adaptation",
]);
const PRODUCER_JOBS = new Set(["Producer", "Executive Producer"]);
const KEY_CREW_ROLES = [
  { jobs: new Set(["Director"]), label: "Direção" },
  { jobs: WRITER_JOBS, label: "Roteiro" },
  { jobs: PRODUCER_JOBS, label: "Produção" },
] as const;
const SERIES_CREW_ROLES = [
  { jobs: new Set(["Creator"]), label: "Criação" },
  { jobs: PRODUCER_JOBS, label: "Produção" },
] as const;

function episodeCount(value: number | null | undefined): number | null {
  return value && value > 0 ? value : null;
}

function toAggregateCast(
  cast: z.infer<typeof aggregateCastSchema>,
): CastMember[] {
  return uniqueCast(
    cast.map((member) => ({
      id: member.id,
      name: member.name,
      character: member.roles?.[0]?.character ?? "",
      profilePath: member.profile_path,
      episodeCount: episodeCount(member.total_episode_count),
    })),
  );
}

function uniqueCast(cast: CastMember[]): CastMember[] {
  const seen = new Set<number>();
  return cast
    .filter((member) => {
      if (seen.has(member.id)) return false;
      seen.add(member.id);
      return true;
    });
}

function uniquePeople(
  people: Array<{ id?: number | null; name: string }>,
): CreditPerson[] {
  const seen = new Set<string>();
  const result: CreditPerson[] = [];
  for (const person of people) {
    const name = person.name.trim();
    if (!name) continue;
    const id = person.id && person.id > 0 ? person.id : null;
    const key = id ? `id-${id}` : `name-${name}`;
    if (seen.has(key)) continue;
    seen.add(key);
    result.push({ id, name });
  }
  return result;
}

function crewByJobs(
  crew: Array<{ id?: number | null; name: string; job?: string | null }>,
  jobs: Set<string> | string,
): CreditPerson[] {
  const wanted = typeof jobs === "string" ? new Set([jobs]) : jobs;
  return uniquePeople(crew.filter((member) => member.job && wanted.has(member.job)));
}

function crewKey(member: { id?: number | null; name: string }): string | null {
  const name = member.name.trim();
  if (!name) return null;
  const id = member.id && member.id > 0 ? member.id : null;
  return id ? `id-${id}` : `name-${name}`;
}

function keyCrew(
  crew: Array<{
    id?: number | null;
    name: string;
    job?: string | null;
    profile_path?: string | null;
  }>,
  roles: ReadonlyArray<{ jobs: Set<string>; label: string }> = KEY_CREW_ROLES,
): CrewMember[] {
  const byKey = new Map<string, CrewMember>();
  const order: string[] = [];

  for (const role of roles) {
    for (const member of crew) {
      if (!member.job || !role.jobs.has(member.job)) continue;
      const name = member.name.trim();
      const key = crewKey(member);
      if (!key) continue;
      const id = member.id && member.id > 0 ? member.id : null;
      const existing = byKey.get(key);
      if (existing) {
        if (!existing.jobs.includes(role.label)) existing.jobs.push(role.label);
        if (!existing.profilePath && member.profile_path) existing.profilePath = member.profile_path;
        continue;
      }
      byKey.set(key, {
        id,
        name,
        profilePath: member.profile_path ?? null,
        jobs: [role.label],
      });
      order.push(key);
    }
  }

  return order.flatMap((key) => {
    const member = byKey.get(key);
    return member ? [member] : [];
  });
}

function collectCrew(
  crew: Array<{
    id?: number | null;
    name: string;
    job?: string | null;
    profile_path?: string | null;
  }>,
): CrewMember[] {
  const byKey = new Map<string, CrewMember>();
  const order: string[] = [];

  for (const member of crew) {
    const name = member.name.trim();
    const key = crewKey(member);
    if (!key) continue;
    const job = member.job?.trim() ?? "";
    const id = member.id && member.id > 0 ? member.id : null;
    const existing = byKey.get(key);
    if (existing) {
      if (job && !existing.jobs.includes(job)) existing.jobs.push(job);
      if (!existing.profilePath && member.profile_path) existing.profilePath = member.profile_path;
      continue;
    }
    byKey.set(key, {
      id,
      name,
      profilePath: member.profile_path ?? null,
      jobs: job ? [job] : [],
    });
    order.push(key);
  }

  return order.flatMap((key) => {
    const member = byKey.get(key);
    return member ? [member] : [];
  });
}

function seriesCrew(
  createdBy: Array<{
    id?: number | null;
    name: string;
    profile_path?: string | null;
  }>,
  crew: Array<{
    id?: number | null;
    name: string;
    job?: string | null;
    profile_path?: string | null;
  }>,
): CrewMember[] {
  const photos = new Map<string, string>();
  for (const member of [...createdBy, ...crew]) {
    const key = crewKey(member);
    if (!key || !member.profile_path || photos.has(key)) continue;
    photos.set(key, member.profile_path);
  }

  return keyCrew(
    [
      ...createdBy.map((person) => ({
        id: person.id,
        name: person.name,
        job: "Creator",
        profile_path: person.profile_path ?? photos.get(crewKey(person) ?? "") ?? null,
      })),
      ...crew,
    ],
    SERIES_CREW_ROLES,
  );
}

function sharedDetails(
  raw: z.infer<typeof movieDetailsSchema> | z.infer<typeof tvDetailsSchema>,
  type: MediaType,
) {
  return {
    ...toSummary(raw, type),
    tagline: raw.tagline,
    voteCount: raw.vote_count ?? 0,
    genres: raw.genres ?? [],
    status: raw.status ? (STATUS_LABELS[raw.status] ?? raw.status) : null,
    trailer: pickTrailer(raw.videos?.results ?? []),
    recommendations: toSummaries(raw.recommendations?.results ?? [], type)
      .filter((item) => item.id !== raw.id)
      .slice(0, RECOMMENDATION_LIMIT),
    homepage: parseHttpUrl(raw.homepage),
  };
}

export function parseMediaDetails(data: unknown, type: MediaType): MediaDetails {
  if (type === "movie") {
    const raw = movieDetailsSchema.parse(data);
    return {
      ...sharedDetails(raw, type),
      originalTitle: raw.original_title,
      releaseDate: parseDate(raw.release_date),
      runtime: raw.runtime || null,
      seasonCount: null,
      episodeCount: null,
      creators: crewByJobs(raw.credits?.crew ?? [], "Director"),
      writers: crewByJobs(raw.credits?.crew ?? [], WRITER_JOBS),
      crew: keyCrew(raw.credits?.crew ?? []),
      allCrew: collectCrew(raw.credits?.crew ?? []),
      seasons: [],
      cast: uniqueCast(
        (raw.credits?.cast ?? []).map((member) => ({
          id: member.id,
          name: member.name,
          character: member.character,
          profilePath: member.profile_path,
          episodeCount: null,
        })),
      ),
      imdbId: parseImdbId(raw.imdb_id, raw.external_ids?.imdb_id),
      collection: raw.belongs_to_collection?.name
        ? {
            id: raw.belongs_to_collection.id,
            name: raw.belongs_to_collection.name,
            posterPath: raw.belongs_to_collection.poster_path,
            backdropPath: raw.belongs_to_collection.backdrop_path,
          }
        : null,
      lastAirDate: null,
      inProduction: null,
      episodeRuntimes: raw.runtime && raw.runtime > 0 ? [raw.runtime] : [],
      lastEpisode: null,
      nextEpisode: null,
    };
  }

  const raw = tvDetailsSchema.parse(data);
  const listedRuntimes = [...new Set((raw.episode_run_time ?? []).filter((value) => value > 0))];
  const fallbackRuntime = raw.last_episode_to_air?.runtime || raw.next_episode_to_air?.runtime || 0;
  const episodeRuntimes = listedRuntimes.length > 0 ? listedRuntimes : fallbackRuntime > 0 ? [fallbackRuntime] : [];
  return {
    ...sharedDetails(raw, type),
    originalTitle: raw.original_name,
    releaseDate: parseDate(raw.first_air_date),
    runtime: episodeRuntimes[0] ?? null,
    seasonCount: raw.number_of_seasons,
    episodeCount: raw.number_of_episodes,
    creators: uniquePeople(raw.created_by ?? []),
    writers: [],
    crew: seriesCrew(raw.created_by ?? [], raw.credits?.crew ?? []),
    allCrew: collectCrew([
      ...(raw.created_by ?? []).map((person) => ({
        id: person.id,
        name: person.name,
        job: "Creator",
        profile_path: person.profile_path ?? null,
      })),
      ...(raw.aggregate_credits?.crew ?? []).flatMap((member) => {
        const jobs = (member.jobs ?? []).map((item) => item.job).filter(Boolean);
        if (jobs.length === 0) {
          return [{ id: member.id, name: member.name, job: "", profile_path: member.profile_path }];
        }
        return jobs.map((job) => ({
          id: member.id,
          name: member.name,
          job,
          profile_path: member.profile_path,
        }));
      }),
      ...(raw.aggregate_credits?.crew?.length ? [] : (raw.credits?.crew ?? [])),
    ]),
    seasons: (raw.seasons ?? [])
      .filter((season) => season.season_number > 0)
      .map((season) => ({
        id: season.id,
        number: season.season_number,
        name: season.name || `Temporada ${season.season_number}`,
        episodeCount: season.episode_count ?? 0,
        year: parseYear(season.air_date),
        posterPath: season.poster_path,
      })),
    cast: toAggregateCast(raw.aggregate_credits?.cast ?? []),
    imdbId: parseImdbId(raw.external_ids?.imdb_id),
    collection: null,
    lastAirDate: parseDate(raw.last_air_date),
    inProduction: raw.in_production ?? null,
    episodeRuntimes,
    lastEpisode: parseEpisode(raw.last_episode_to_air),
    nextEpisode: parseEpisode(raw.next_episode_to_air),
  };
}

const collectionSchema = z.object({
  id: z.number().int().positive(),
  name: text,
  overview: text,
  poster_path: imagePath,
  backdrop_path: imagePath,
  parts: z.array(summarySchema).nullish(),
});

export function parseMovieCollection(data: unknown): MovieCollection {
  const raw = collectionSchema.parse(data);
  const parts = toSummaries(raw.parts ?? [], "movie")
    .filter((item) => !item.adult)
    .toSorted((a, b) => {
      if (a.year === null && b.year === null) return a.title.localeCompare(b.title, "pt-BR");
      if (a.year === null) return 1;
      if (b.year === null) return -1;
      return a.year - b.year || a.title.localeCompare(b.title, "pt-BR");
    });

  return {
    id: raw.id,
    name: raw.name || "Coleção",
    overview: raw.overview,
    posterPath: raw.poster_path,
    backdropPath: raw.backdrop_path,
    parts,
  };
}

const seasonCrewSchema = z.object({
  id: z.number().int().positive().nullish(),
  name: z.string(),
  job: z.string().nullish(),
});

const seasonEpisodeSchema = z.object({
  id: z.number().int().positive(),
  name: text,
  episode_number: z.number().int(),
  overview: text,
  air_date: z.string().nullish(),
  runtime: optionalNumber,
  vote_average: optionalNumber,
  vote_count: optionalNumber,
  still_path: imagePath,
  crew: z.array(seasonCrewSchema).nullish(),
});

const seasonDetailsSchema = z.object({
  name: text,
  overview: text,
  poster_path: imagePath,
  air_date: z.string().nullish(),
  season_number: z.number().int(),
  vote_average: optionalNumber,
  vote_count: optionalNumber,
  episodes: z.array(seasonEpisodeSchema).nullish(),
  aggregate_credits: z
    .object({
      cast: aggregateCastSchema,
    })
    .nullish(),
});

export function parseSeasonDetails(data: unknown, seriesId: number): SeasonDetails {
  const raw = seasonDetailsSchema.parse(data);
  if (raw.season_number < 1) {
    throw new Error("Season number must be positive");
  }

  const hasVotes = (raw.vote_count ?? 0) > 0 && (raw.vote_average ?? 0) > 0;
  const episodes = (raw.episodes ?? [])
    .filter((episode) => episode.episode_number > 0)
    .map((episode) => {
      const episodeVotes = (episode.vote_count ?? 0) > 0 && (episode.vote_average ?? 0) > 0;
      return {
        id: episode.id,
        name: episode.name || `Episódio ${episode.episode_number}`,
        episodeNumber: episode.episode_number,
        overview: episode.overview,
        airDate: parseDate(episode.air_date),
        runtime: episode.runtime && episode.runtime > 0 ? episode.runtime : null,
        rating: episodeVotes ? episode.vote_average : null,
        stillPath: episode.still_path,
        directors: crewByJobs(episode.crew ?? [], "Director"),
        writers: crewByJobs(episode.crew ?? [], WRITER_JOBS),
      };
    });

  return {
    seriesId,
    number: raw.season_number,
    name: raw.name || `Temporada ${raw.season_number}`,
    overview: raw.overview,
    posterPath: raw.poster_path,
    airDate: parseDate(raw.air_date),
    year: parseYear(raw.air_date),
    rating: hasVotes ? raw.vote_average : null,
    voteCount: raw.vote_count ?? 0,
    episodeCount: episodes.length,
    cast: toAggregateCast(raw.aggregate_credits?.cast ?? []),
    episodes,
  };
}

function parseImdbPersonId(...candidates: Array<string | null | undefined>): string | null {
  for (const value of candidates) {
    const id = value?.trim();
    if (id && /^nm\d+$/.test(id)) return id;
  }
  return null;
}

const personCreditSchema = summarySchema.extend({
  character: text,
  job: text,
  department: text,
});

const personDetailsSchema = z.object({
  id: z.number().int().positive(),
  name: text,
  biography: text,
  birthday: z.string().nullish(),
  deathday: z.string().nullish(),
  place_of_birth: text,
  profile_path: imagePath,
  known_for_department: text,
  imdb_id: z.string().nullish(),
  external_ids: z.object({ imdb_id: z.string().nullish() }).nullish(),
  combined_credits: z
    .object({
      cast: z.array(personCreditSchema).nullish(),
      crew: z.array(personCreditSchema).nullish(),
    })
    .nullish(),
});

function creditDate(raw: z.infer<typeof personCreditSchema>, type: MediaType): string {
  return (type === "movie" ? raw.release_date : raw.first_air_date) ?? "";
}

function toPersonCredits(
  raws: z.infer<typeof personCreditSchema>[],
  roleOf: (raw: z.infer<typeof personCreditSchema>) => string,
): PersonCredit[] {
  const grouped = new Map<string, PersonCredit & { date: string; roles: string[] }>();

  for (const raw of raws) {
    const type = raw.media_type;
    if (type !== "movie" && type !== "tv") continue;
    if (raw.adult === true) continue;
    const summary = toSummary(raw, type);
    const key = `${type}-${summary.id}`;
    const role = roleOf(raw);
    const existing = grouped.get(key);
    if (existing) {
      if (role && !existing.roles.includes(role)) existing.roles.push(role);
      continue;
    }
    grouped.set(key, {
      id: summary.id,
      type,
      title: summary.title,
      posterPath: summary.posterPath,
      year: summary.year,
      rating: summary.rating,
      role,
      date: creditDate(raw, type),
      roles: role ? [role] : [],
    });
  }

  return [...grouped.values()]
    .toSorted((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title, "pt-BR"))
    .map(({ id, type, title, posterPath, year, rating, roles }) => ({
      id,
      type,
      title,
      posterPath,
      year,
      rating,
      role: roles.join(", "),
    }));
}

export function parsePersonDetails(data: unknown): PersonDetails {
  const raw = personDetailsSchema.parse(data);
  return {
    id: raw.id,
    name: raw.name || "Pessoa",
    biography: raw.biography,
    birthday: parseDate(raw.birthday),
    deathday: parseDate(raw.deathday),
    placeOfBirth: raw.place_of_birth || null,
    profilePath: raw.profile_path,
    department: raw.known_for_department || null,
    imdbId: parseImdbPersonId(raw.imdb_id, raw.external_ids?.imdb_id),
    acting: toPersonCredits(raw.combined_credits?.cast ?? [], (credit) => credit.character),
    crew: toPersonCredits(raw.combined_credits?.crew ?? [], (credit) => credit.job),
  };
}
