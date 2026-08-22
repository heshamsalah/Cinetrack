// Phase 1: plain fetch, one request per watchlisted movie, straight in the
// component. Obviously inefficient — that's not the lesson yet.

import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { FlatList, Image, Pressable, StyleSheet, Text, View } from "react-native";

import { getMovieDetail } from "@/features/movies/api/getMovieDetail";
import { Movie } from "@/features/movies/types";

import { useWatchlist } from "../context/watchlist";

export default function WatchlistScreen() {
  const { movieIds } = useWatchlist();
  const [movies, setMovies] = useState<Movie[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (movieIds.length === 0) {
      setMovies([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    Promise.all(movieIds.map((id) => getMovieDetail(id))).then((results) => {
      setMovies(results);
      setIsLoading(false);
    });
  }, [movieIds]);

  if (isLoading) {
    return (
      <View style={styles.centered}>
        <Text>Loading…</Text>
      </View>
    );
  }

  if (movies.length === 0) {
    return (
      <View style={styles.centered}>
        <Text>Nothing here yet. Add a movie from its detail screen.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.titleRow}>
        <Ionicons name="bookmark-outline" size={26} />
        <Text style={styles.title}>Watchlist</Text>
      </View>
      <FlatList
        data={movies}
        keyExtractor={(movie) => String(movie.id)}
        renderItem={({ item }) => (
          <Pressable style={styles.card} onPress={() => router.push(`/${item.id}`)}>
            <Image
              source={{ uri: `https://image.tmdb.org/t/p/original${item.poster_path}` }}
              style={styles.poster}
            />
            <View style={styles.cardInfo}>
              <Text numberOfLines={2}>{item.title}</Text>
              <Text>⭐ {item.vote_average.toFixed(1)}</Text>
            </View>
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 60,
    paddingHorizontal: 16,
  },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 32,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 12,
  },
  title: {
    fontSize: 28,
    fontWeight: "600",
  },
  card: {
    flexDirection: "row",
    gap: 12,
    paddingVertical: 8,
  },
  poster: {
    width: 92,
    height: 138,
    borderRadius: 4,
  },
  cardInfo: {
    flex: 1,
    justifyContent: "center",
    gap: 4,
  },
});
