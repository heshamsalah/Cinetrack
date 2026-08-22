// Phase 1: the dumb way, on purpose. Plain axios, plain useState, plain
// FlatList, plain <Image> loading full-size /original posters. No memoization.

import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { FlatList, Image, Pressable, StyleSheet, Text, View } from "react-native";

import { getPopular } from "../api/getPopular";
import { Movie } from "../types";

export default function PopularMoviesScreen() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getPopular()
      .then((results) => setMovies(results))
      .catch((err) => setError(err.message))
      .finally(() => setIsLoading(false));
  }, []);

  if (isLoading) {
    return (
      <View style={styles.centered}>
        <Text>Loading…</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centered}>
        <Text>Something went wrong: {error}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.titleRow}>
        <Ionicons name="film-outline" size={26} />
        <Text style={styles.title}>Movies</Text>
      </View>
      <FlatList
        horizontal
        showsHorizontalScrollIndicator={false}
        data={movies}
        keyExtractor={(movie) => String(movie.id)}
        renderItem={({ item }) => (
          <Pressable
            style={styles.horizontalCard}
            onPress={() => router.push(`/${item.id}`)}>
            <Image
              source={{ uri: `https://image.tmdb.org/t/p/original${item.poster_path}` }}
              style={styles.horizontalPoster}
            />
            <Text numberOfLines={1} style={styles.horizontalTitle}>
              {item.title}
            </Text>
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
  horizontalCard: {
    width: 110,
    marginRight: 12,
  },
  horizontalPoster: {
    width: 110,
    height: 165,
    borderRadius: 4,
  },
  horizontalTitle: {
    marginTop: 4,
  },
});
