import { describe, expect, it } from "vitest";
import {
  parseGenres,
  parseMediaDetails,
  parseMediaPage,
  parseMovieCollection,
  parsePersonDetails,
  parsePersonPage,
  parseSeasonDetails,
} from "./tmdb-types";

const movie = {
  id: 1,
  title: "Duna",
  overview: "Sinopse",
  poster_path: "/poster.jpg",
  backdrop_path: null,
  release_date: "2021-09-15",
  vote_average: 7.8,
  vote_count: 100,
};

describe("parseMediaPage", () => {
  it("normalizes movies and caps total pages", () => {
    const page = parseMediaPage(
      { page: 1, total_pages: 9000, total_results: 180000, results: [movie, movie] },
      "movie",
    );
    expect(page.totalPages).toBe(500);
    expect(page.items).toEqual([
      {
        id: 1,
        type: "movie",
        title: "Duna",
        overview: "Sinopse",
        posterPath: "/poster.jpg",
        backdropPath: null,
        year: 2021,
        rating: 7.8,
        adult: false,
      },
    ]);
  });

  it("filters people out of multi search", () => {
    const page = parseMediaPage(
      {
        page: 1,
        total_pages: 1,
        total_results: 3,
        results: [
          { ...movie, media_type: "movie" },
          { id: 2, name: "Ator", media_type: "person" },
          { id: 3, name: "Dark", media_type: "tv", first_air_date: "", vote_average: 0, vote_count: 0 },
        ],
      },
      "multi",
    );
    expect(page.items.map((item) => [item.type, item.title, item.year, item.rating])).toEqual([
      ["movie", "Duna", 2021, 7.8],
      ["tv", "Dark", null, null],
    ]);
  });

  it("drops unsafe image paths", () => {
    const page = parseMediaPage(
      { page: 1, total_pages: 1, total_results: 1, results: [{ ...movie, poster_path: "//evil.com/x" }] },
      "movie",
    );
    expect(page.items[0]?.posterPath).toBeNull();
  });

  it("marks adult titles", () => {
    const page = parseMediaPage(
      { page: 1, total_pages: 1, total_results: 1, results: [{ ...movie, adult: true }] },
      "movie",
    );
    expect(page.items[0]?.adult).toBe(true);
  });

  it("rejects malformed payloads", () => {
    expect(() => parseMediaPage({ results: "nope" }, "movie")).toThrow();
  });
});

describe("parsePersonPage", () => {
  it("maps people and caps total pages", () => {
    const page = parsePersonPage({
      page: 1,
      total_pages: 9000,
      total_results: 40,
      results: [
        {
          id: 31,
          name: "Timothée",
          profile_path: "/face.jpg",
          known_for_department: "Acting",
          adult: false,
          known_for: [{ title: "Duna" }, { name: "Dark" }, { title: "Wonka" }, { title: "Extra" }],
        },
        {
          id: 31,
          name: "Duplicado",
          profile_path: null,
        },
      ],
    });

    expect(page.totalPages).toBe(500);
    expect(page.items).toEqual([
      {
        id: 31,
        name: "Timothée",
        profilePath: "/face.jpg",
        department: "Acting",
        knownFor: ["Duna", "Dark", "Wonka"],
        adult: false,
      },
    ]);
  });
});

describe("parseGenres", () => {
  it("sorts genres by name", () => {
    expect(
      parseGenres({ genres: [{ id: 2, name: "Drama" }, { id: 1, name: "Ação" }] }).map((g) => g.name),
    ).toEqual(["Ação", "Drama"]);
  });
});

describe("parseMediaDetails", () => {
  it("maps movie details and picks the best trailer", () => {
    const details = parseMediaDetails(
      {
        ...movie,
        original_title: "Dune",
        runtime: 155,
        status: "Released",
        homepage: "https://www.dunemovie.com/",
        imdb_id: "tt1160419",
        belongs_to_collection: {
          id: 726871,
          name: "Duna",
          poster_path: "/collection.jpg",
          backdrop_path: "/collection-bg.jpg",
        },
        genres: [{ id: 878, name: "Ficção científica" }],
        credits: {
          cast: [{ id: 10, name: "Timothée", character: "Paul", profile_path: null }],
          crew: [
            { id: 137427, name: "Denis Villeneuve", job: "Director", profile_path: "/denis.jpg" },
            { id: 137427, name: "Denis Villeneuve", job: "Screenplay", profile_path: "/denis.jpg" },
            { id: 5813, name: "Jon Spaihts", job: "Writer", profile_path: null },
            { name: "Outro", job: "Producer", profile_path: "/prod.jpg" },
            { id: 99, name: "Foto", job: "Editor" },
          ],
        },
        videos: {
          results: [
            { key: "teaser1", name: "Teaser", site: "YouTube", type: "Teaser", iso_639_1: "pt" },
            { key: "trailer1", name: "Trailer", site: "YouTube", type: "Trailer", iso_639_1: "en" },
            { key: "trailer2", name: "Trailer PT", site: "YouTube", type: "Trailer", iso_639_1: "pt" },
            { key: "vimeo12", name: "Vimeo", site: "Vimeo", type: "Trailer", iso_639_1: "pt" },
          ],
        },
        recommendations: { results: [movie, { ...movie, id: 2, title: "Outro" }] },
      },
      "movie",
    );

    expect(details).toMatchObject({
      runtime: 155,
      status: "Lançado",
      creators: [{ id: 137427, name: "Denis Villeneuve" }],
      writers: [
        { id: 137427, name: "Denis Villeneuve" },
        { id: 5813, name: "Jon Spaihts" },
      ],
      trailer: { key: "trailer2", name: "Trailer PT" },
      homepage: "https://www.dunemovie.com/",
      imdbId: "tt1160419",
      collection: {
        id: 726871,
        name: "Duna",
        posterPath: "/collection.jpg",
        backdropPath: "/collection-bg.jpg",
      },
      crew: [
        { id: 137427, name: "Denis Villeneuve", profilePath: "/denis.jpg", jobs: ["Direção", "Roteiro"] },
        { id: 5813, name: "Jon Spaihts", profilePath: null, jobs: ["Roteiro"] },
        { id: null, name: "Outro", profilePath: "/prod.jpg", jobs: ["Produção"] },
      ],
    });
    expect(details.cast[0]).toMatchObject({ character: "Paul", episodeCount: null });
    expect(details.allCrew.map((member) => member.name)).toEqual([
      "Denis Villeneuve",
      "Jon Spaihts",
      "Outro",
      "Foto",
    ]);
    expect(details.recommendations.map((item) => item.id)).toEqual([2]);
  });

  it("keeps the full cast list", () => {
    const details = parseMediaDetails(
      {
        ...movie,
        credits: {
          cast: Array.from({ length: 18 }, (_, index) => ({
            id: index + 1,
            name: `Ator ${index + 1}`,
            character: "Papel",
            profile_path: null,
          })),
          crew: [],
        },
      },
      "movie",
    );
    expect(details.cast).toHaveLength(18);
  });

  it("maps series details", () => {
    const details = parseMediaDetails(
      {
        id: 5,
        name: "Dark",
        first_air_date: "2017-12-01",
        last_air_date: "2020-06-27",
        in_production: false,
        number_of_seasons: 3,
        number_of_episodes: 26,
        episode_run_time: [],
        last_episode_to_air: {
          name: "O Fim",
          season_number: 3,
          episode_number: 8,
          air_date: "2020-06-27",
          runtime: 52,
        },
        next_episode_to_air: null,
        external_ids: { imdb_id: "tt5753856" },
        homepage: "javascript:alert(1)",
        created_by: [{ id: 1223, name: "Baran bo Odar" }],
        credits: {
          crew: [
            { id: 1223, name: "Baran bo Odar", job: "Executive Producer", profile_path: "/baran.jpg" },
            { id: 1213792, name: "Jantje Friese", job: "Producer", profile_path: "/jantje.jpg" },
            { id: 99, name: "Diretor", job: "Director", profile_path: "/dir.jpg" },
            { name: "Produção sem id", job: "Producer", profile_path: "/prod.jpg" },
          ],
        },
        seasons: [
          { id: 1, season_number: 0, name: "Especiais", episode_count: 2 },
          { id: 2, season_number: 1, name: "Temporada 1", episode_count: 10, air_date: "2017-12-01" },
        ],
        aggregate_credits: {
          cast: [{ id: 7, name: "Louis", roles: [{ character: "Jonas" }], total_episode_count: 26 }],
          crew: [{ id: 88, name: "Montador", profile_path: null, jobs: [{ job: "Editor" }] }],
        },
      },
      "tv",
    );

    expect(details).toMatchObject({
      title: "Dark",
      seasonCount: 3,
      episodeCount: 26,
      runtime: 52,
      episodeRuntimes: [52],
      creators: [{ id: 1223, name: "Baran bo Odar" }],
      writers: [],
      crew: [
        { id: 1223, name: "Baran bo Odar", profilePath: "/baran.jpg", jobs: ["Criação", "Produção"] },
        { id: 1213792, name: "Jantje Friese", profilePath: "/jantje.jpg", jobs: ["Produção"] },
        { id: null, name: "Produção sem id", profilePath: "/prod.jpg", jobs: ["Produção"] },
      ],
      collection: null,
      trailer: null,
      lastAirDate: "2020-06-27",
      inProduction: false,
      imdbId: "tt5753856",
      homepage: null,
      lastEpisode: {
        name: "O Fim",
        seasonNumber: 3,
        episodeNumber: 8,
        airDate: "2020-06-27",
      },
      nextEpisode: null,
    });
    expect(details.seasons).toHaveLength(1);
    expect(details.cast[0]).toMatchObject({ character: "Jonas", episodeCount: 26 });
    expect(details.allCrew.map((member) => member.name)).toEqual([
      "Baran bo Odar",
      "Montador",
    ]);
  });
});

describe("parseMovieCollection", () => {
  it("maps collection parts and falls back to name", () => {
    const collection = parseMovieCollection({
      id: 726871,
      name: "Duna",
      overview: "Saga",
      poster_path: "/poster.jpg",
      backdrop_path: null,
      parts: [
        { ...movie, id: 2, title: undefined, name: "Duna: Parte 2", release_date: "2024-02-27" },
        { ...movie, adult: true, id: 99, title: "Adulto" },
        movie,
      ],
    });

    expect(collection).toMatchObject({ id: 726871, name: "Duna", overview: "Saga" });
    expect(collection.parts.map((item) => [item.id, item.title, item.year])).toEqual([
      [1, "Duna", 2021],
      [2, "Duna: Parte 2", 2024],
    ]);
  });
});

describe("parseSeasonDetails", () => {
  it("maps episodes with directors and writers", () => {
    const season = parseSeasonDetails(
      {
        name: "Temporada 1",
        overview: "Começo",
        poster_path: "/season.jpg",
        air_date: "2017-12-01",
        season_number: 1,
        vote_average: 8.2,
        vote_count: 40,
        aggregate_credits: {
          cast: [{ id: 7, name: "Louis", roles: [{ character: "Jonas" }], total_episode_count: 10 }],
        },
        episodes: [
          {
            id: 11,
            name: "Segredos",
            episode_number: 1,
            overview: "Some people.",
            air_date: "2017-12-01",
            runtime: 52,
            vote_average: 8,
            vote_count: 10,
            still_path: "/still.jpg",
            crew: [
              { id: 20, name: "Baran", job: "Director" },
              { id: 21, name: "Jantje", job: "Writer" },
            ],
          },
        ],
      },
      70523,
    );

    expect(season).toMatchObject({
      seriesId: 70523,
      number: 1,
      name: "Temporada 1",
      episodeCount: 1,
      rating: 8.2,
    });
    expect(season.episodes[0]).toMatchObject({
      episodeNumber: 1,
      directors: [{ id: 20, name: "Baran" }],
      writers: [{ id: 21, name: "Jantje" }],
    });
    expect(season.cast[0]).toMatchObject({ character: "Jonas", episodeCount: 10 });
  });
});

describe("parsePersonDetails", () => {
  it("maps biography and combined credits", () => {
    const person = parsePersonDetails({
      id: 31,
      name: "Timothée",
      biography: "Ator",
      birthday: "1995-12-27",
      deathday: null,
      place_of_birth: "New York",
      profile_path: "/face.jpg",
      known_for_department: "Acting",
      imdb_id: "nm3109964",
      combined_credits: {
        cast: [
          {
            ...movie,
            media_type: "movie",
            character: "Paul",
          },
          {
            id: 5,
            name: "Dark",
            media_type: "tv",
            first_air_date: "2017-12-01",
            character: "Jonas",
            adult: false,
          },
        ],
        crew: [
          {
            ...movie,
            media_type: "movie",
            job: "Director",
          },
          {
            ...movie,
            media_type: "movie",
            job: "Writer",
          },
        ],
      },
    });

    expect(person).toMatchObject({
      name: "Timothée",
      birthday: "1995-12-27",
      department: "Acting",
      imdbId: "nm3109964",
    });
    expect(person.acting.map((item) => [item.type, item.title, item.role])).toEqual([
      ["movie", "Duna", "Paul"],
      ["tv", "Dark", "Jonas"],
    ]);
    expect(person.crew).toEqual([
      expect.objectContaining({ title: "Duna", role: "Director, Writer" }),
    ]);
  });
});
