// Phase 11: a large synthetic watchlist to make the Stats computation feel
// genuinely heavy, without depending on a real TMDB-sized watchlist.

export type FakeMovie = {
  id: number;
  genre: string;
  year: number;
  rating: number;
};

export const GENRES = [
  "Action",
  "Comedy",
  "Drama",
  "Horror",
  "Sci-Fi",
  "Romance",
  "Animation",
  "Documentary",
];

export function generateFakeWatchlist(count: number): FakeMovie[] {
  const movies: FakeMovie[] = [];
  for (let i = 0; i < count; i++) {
    movies.push({
      id: i,
      genre: GENRES[i % GENRES.length],
      year: 1970 + (i % 55), // spread across 1970-2024
      rating: 1 + (i % 10), // 1-10
    });
  }
  return movies;
}
