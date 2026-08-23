export type Movie = {
  id: number;
  title: string;
  poster_path: string | null;
  backdrop_path: string | null;
  vote_average: number;
};

export type MovieDetail = Movie & {
  backdrop_path: string | null;
  overview: string;
  runtime: number;
  genres: { id: number; name: string }[];
};
