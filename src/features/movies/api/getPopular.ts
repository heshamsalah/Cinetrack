import axios from "axios";

import { Movie } from "../types";

export function getPopular(): Promise<Movie[]> {
  return axios
    .get("https://api.themoviedb.org/3/movie/popular", {
      params: { api_key: process.env.EXPO_PUBLIC_TMDB_KEY },
    })
    .then((res) => res.data.results);
}
