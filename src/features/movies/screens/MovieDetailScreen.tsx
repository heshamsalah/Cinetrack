// Phase 1: same plain pattern as PopularMoviesScreen — axios + useState +
// useEffect, straight in the component.

import MaskedView from "@react-native-masked-view/masked-view";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { useWatchlist } from "@/features/watchlist/context/watchlist";

import { getMovieDetail } from "../api/getMovieDetail";
import { MovieDetail } from "../types";

export default function MovieDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [movie, setMovie] = useState<MovieDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { movieIds, addToWatchlist, removeFromWatchlist } = useWatchlist();
  const isWatchlisted = movieIds.includes(Number(id));

  useEffect(() => {
    getMovieDetail(id)
      .then((data) => setMovie(data))
      .catch((err) => setError(err.message))
      .finally(() => setIsLoading(false));
  }, [id]);

  if (isLoading) {
    return (
      <View style={styles.centered}>
        <Text>Loading…</Text>
      </View>
    );
  }

  if (error || !movie) {
    return (
      <View style={styles.centered}>
        <Text>Something went wrong: {error}</Text>
      </View>
    );
  }

  return (
    <ScrollView>
      <Image
        source={{ uri: `https://image.tmdb.org/t/p/original${movie.backdrop_path}` }}
        style={styles.backdrop}
      />
      <View style={styles.content}>
        <MaskedView
          style={styles.titleMask}
          maskElement={<Text style={styles.title}>{movie.title}</Text>}>
          <LinearGradient
            colors={["#b90c0c", "#000000"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}>
            <Text style={[styles.title, styles.titleInvisible]}>{movie.title}</Text>
          </LinearGradient>
        </MaskedView>
        <Text style={styles.meta}>{movie.runtime} min</Text>
        <Text style={styles.meta}>{movie.genres.map((genre) => genre.name).join(", ")}</Text>

        <Pressable
          style={styles.watchlistButtonWrapper}
          onPress={() =>
            isWatchlisted ? removeFromWatchlist(movie.id) : addToWatchlist(movie.id)
          }>
          <LinearGradient
            colors={["#b90c0c", "#000000"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.watchlistButton}>
            <Text style={styles.watchlistButtonText}>
              {isWatchlisted ? "✓ In watchlist" : "+ Add to watchlist"}
            </Text>
          </LinearGradient>
        </Pressable>

        <Text style={styles.overview}>{movie.overview}</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  backdrop: {
    width: "100%",
    aspectRatio: 16 / 9,
  },
  content: {
    padding: 16,
    gap: 8,
  },
  titleMask: {
    alignSelf: "flex-start",
    flexDirection: "row",
  },
  title: {
    fontSize: 26,
    fontWeight: "600",
  },
  titleInvisible: {
    opacity: 0,
  },
  meta: {
    color: "#020101",
  },
  overview: {
    marginTop: 8,
    lineHeight: 22,
  },
  watchlistButtonWrapper: {
    alignSelf: "flex-start",
  },
  watchlistButton: {
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  watchlistButtonText: {
    color: "#ffffff",
    fontWeight: "600",
  },
});
