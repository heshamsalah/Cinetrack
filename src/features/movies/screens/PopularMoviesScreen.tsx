// Phase 3: fetch via TanStack Query instead of manual useEffect/useState.
// Still no memoization, still plain FlatList/<Image>.

import { Ionicons } from "@expo/vector-icons";
import { useQuery } from "@tanstack/react-query";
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

import { getPopular } from "../api/getPopular";

export default function PopularMoviesScreen() {
  const {
    data: movies = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: ["movies", "popular"],
    queryFn: getPopular,
  });

  if (isLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator color="#ffffff" size="large" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>Something went wrong: {error.message}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.titleRow}>
        <Ionicons name="film-outline" size={26} color="#ffffff" />
        <Text style={styles.title}>Movies</Text>
      </View>
      <FlatList
        data={movies}
        keyExtractor={(movie) => String(movie.id)}
        renderItem={({ item }) => (
          <Pressable style={styles.card} onPress={() => router.push(`/${item.id}`)}>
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
              <Text style={styles.cardText}>⭐ {item.vote_average.toFixed(1)}</Text>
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
    backgroundColor: "#200109",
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
    color: "#ffffff",
  },
  errorText: {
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
