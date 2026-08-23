import axios from "axios";

import { Movie } from "../types";

export type PopularPage = {
  page: number;
  results: Movie[];
  total_pages: number;
};

export function getPopular(page: number): Promise<PopularPage> {
  return axios
    .get("https://api.themoviedb.org/3/movie/popular", {
      params: { api_key: process.env.EXPO_PUBLIC_TMDB_KEY, page },
    })
    .then((res) => res.data);
}
