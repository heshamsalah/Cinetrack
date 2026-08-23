import axios from "axios";

import { Movie } from "@/features/movies/types";

export async function searchMovies(query: string): Promise<Movie[]> {
  console.log("fetching:", query);
  const res = await axios.get("https://api.themoviedb.org/3/search/movie", {
    params: { api_key: process.env.EXPO_PUBLIC_TMDB_KEY, query },
  });
  return res.data.results;
}
