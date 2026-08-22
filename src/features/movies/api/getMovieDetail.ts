import axios from "axios";

import { MovieDetail } from "../types";

export function getMovieDetail(id: number | string): Promise<MovieDetail> {
  return axios
    .get(`https://api.themoviedb.org/3/movie/${id}`, {
      params: { api_key: process.env.EXPO_PUBLIC_TMDB_KEY },
    })
    .then((res) => res.data);
}
