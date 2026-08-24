// Phase 11: deliberately unoptimized — the whole point is to feel this freeze
// the UI before we fix it 3 ways. Real anti-patterns a beginner might write,
// not an artificial delay:
//  - genre breakdown & decade distribution: filter the FULL array once per
//    bucket, instead of a single pass.
//  - "duplicate check": for every movie, scan the WHOLE array again — O(n^2).
//    This one alone is what actually causes the freeze at any real watchlist size.

import { FakeMovie, GENRES } from "./generateFakeWatchlist";

export type Stats = {
  genreBreakdown: { genre: string; count: number }[];
  decadeDistribution: { decade: number; count: number }[];
  averageRating: number;
  duplicateIdsFound: number;
};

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

// Fix 2/3: chunking. Same per-movie work as computeStats (including the
// O(n^2) duplicate check) — the total work isn't less, it's just spread
// across many small batches via requestAnimationFrame instead of one big
// synchronous block. Each batch stays well under a frame's budget, so the
// UI never freezes, even though the whole computation still takes a
// similar amount of wall-clock time to finish.
export function computeStatsChunked(
  movies: FakeMovie[],
  onComplete: (stats: Stats) => void,
  onProgress?: (done: number, total: number) => void,
  chunkSize = 50,
) {
  const genreCounts = new Map<string, number>(GENRES.map((g) => [g, 0]));
  const decadeCounts = new Map<number, number>();
  let ratingSum = 0;
  let duplicateIdsFound = 0;
  let index = 0;

  function processChunk() {
    const end = Math.min(index + chunkSize, movies.length);
    for (; index < end; index++) {
      const movie = movies[index];
      genreCounts.set(movie.genre, (genreCounts.get(movie.genre) ?? 0) + 1);
      const decade = Math.floor(movie.year / 10) * 10;
      decadeCounts.set(decade, (decadeCounts.get(decade) ?? 0) + 1);
      ratingSum += movie.rating;

      // Same deliberately heavy duplicate check as before, just chunked now.
      const matches = movies.filter((other) => other.id === movie.id);
      if (matches.length > 1) duplicateIdsFound++;
    }

    onProgress?.(index, movies.length);

    if (index < movies.length) {
      requestAnimationFrame(processChunk);
    } else {
      const genreBreakdown = GENRES.map((genre) => ({
        genre,
        count: genreCounts.get(genre) ?? 0,
      }));
      const decadeDistribution = Array.from(decadeCounts.entries())
        .map(([decade, count]) => ({ decade, count }))
        .sort((a, b) => a.decade - b.decade);

      onComplete({
        genreBreakdown,
        decadeDistribution,
        averageRating: ratingSum / movies.length,
        duplicateIdsFound,
      });
    }
  }

  processChunk();
}
