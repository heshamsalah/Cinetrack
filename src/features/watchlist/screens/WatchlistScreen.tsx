// Phase 3: one query per watchlisted movie via useQueries, instead of a
// manual Promise.all in useEffect. Still one request per saved id.

import { Ionicons } from "@expo/vector-icons";
import { useIsFocused } from "@react-navigation/native";
import { useQueries } from "@tanstack/react-query";
import { router } from "expo-router";
import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { getMovieDetail } from "@/features/movies/api/getMovieDetail";

import { useWatchlist } from "../context/watchlist";

export default function WatchlistScreen() {
  const { movieIds } = useWatchlist();
  // NativeTabs mounts every tab eagerly (no lazy option) — this is the only
  // lever left to stop wasted work on a tab you haven't opened yet.
  const isFocused = useIsFocused();

  const results = useQueries({
    queries: movieIds.map((id) => ({
      queryKey: ["movie", String(id)],
      queryFn: () => getMovieDetail(id),
      staleTime: 60 * 1000,
      enabled: isFocused,
    })),
  });
  // Not focused yet — skip the rest of the render entirely, nothing to show.
  if (!isFocused) {
    return null;
  }

  const isLoading = results.some((result) => result.isLoading);
  const movies = results
    .map((result) => result.data)
    .filter((movie) => movie != null);

  if (isLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator color="#ffffff" size="large" />
      </View>
    );
  }

  if (movies.length === 0) {
    return (
      <View style={styles.container}>
        <View style={styles.titleRow}>
          <View style={styles.titleRowStart}>
            <Ionicons name="bookmark-outline" size={26} color="#ffffff" />
            <Text style={styles.title}>Watchlist</Text>
          </View>
          <Pressable onPress={() => router.push("/stats")}>
            <Ionicons name="stats-chart-outline" size={24} color="#ffffff" />
          </Pressable>
        </View>
        <View style={styles.centered}>
          <Text style={styles.emptyText}>
            Nothing here yet. Add a movie from its detail screen.
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.titleRow}>
        <View style={styles.titleRowStart}>
          <Ionicons name="bookmark-outline" size={26} color="#ffffff" />
          <Text style={styles.title}>Watchlist</Text>
        </View>
        <Pressable onPress={() => router.push("/stats")}>
          <Ionicons name="stats-chart-outline" size={24} color="#0004ff" />
        </Pressable>
      </View>
      <FlatList
        data={movies}
        keyExtractor={(movie) => String(movie.id)}
        renderItem={({ item }) => (
          <Pressable
            style={styles.card}
            onPress={() => router.push(`/${item.id}`)}
          >
            <Image
              source={{
                uri: `https://image.tmdb.org/t/p/original${item.poster_path}`,
              }}
              style={styles.poster}
            />
            <View style={styles.cardInfo}>
              <Text numberOfLines={2} style={styles.cardText}>
                {item.title}
              </Text>
              <Text style={styles.cardText}>
                ⭐ {item.vote_average.toFixed(1)}
              </Text>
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
    backgroundColor: "#200109",
  },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 32,
    backgroundColor: "#200109",
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  titleRowStart: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: "600",
    color: "#ffffff",
  },
  emptyText: {
    color: "#ffffff",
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
  cardText: {
    color: "#ffffff",
  },
});
