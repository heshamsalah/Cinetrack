// Phase 11: deliberately unoptimized — the whole point is to feel this freeze
// the UI before we fix it 3 ways. Real anti-patterns a beginner might write,
// not an artificial delay:
//  - genre breakdown & decade distribution: filter the FULL array once per
//    bucket, instead of a single pass.
//  - "duplicate check": for every movie, scan the WHOLE array again — O(n^2).
//    This one alone is what actually causes the freeze at any real watchlist size.

import { FakeMovie  } from "./generateFakeWatchlist";

export type Stats = {
  genreBreakdown: { genre: string; count: number }[];
  decadeDistribution: { decade: number; count: number }[];
  averageRating: number;
  duplicateIdsFound: number;
};

const GENRES = [
  "Action",
  "Comedy",
  "Drama",
  "Horror",
  "Sci-Fi",
  "Romance",
  "Animation",
  "Documentary",
];

export function computeStats(movies: FakeMovie[]): Stats {
  // Genre breakdown — filters the full array once per genre.
  const genreBreakdown = GENRES.map((genre) => ({
    genre,
    count: movies.filter((movie) => movie.genre === genre).length,
  }));

  // Decade distribution — same pattern, filters the full array per decade.
  const decades = Array.from(
    new Set(movies.map((movie) => Math.floor(movie.year / 10) * 10)),
  );
  const decadeDistribution = decades
    .map((decade) => ({
      decade,
      count: movies.filter(
        (movie) => Math.floor(movie.year / 10) * 10 === decade,
      ).length,
    }))
    .sort((a, b) => a.decade - b.decade);

  const averageRating =
    movies.reduce((sum, movie) => sum + movie.rating, 0) / movies.length;

  // The actual freeze-maker: O(n^2). For every movie, re-scan the whole
  // array to check for a duplicate id. Nobody needs this on a real
  // watchlist (ids are already unique) — it's here purely to make the
  // freeze impossible to miss.
  let duplicateIdsFound = 0;
  for (const movie of movies) {
    const matches = movies.filter((other) => other.id === movie.id);
    if (matches.length > 1) duplicateIdsFound++;
  }

  return { genreBreakdown, decadeDistribution, averageRating, duplicateIdsFound };
}
