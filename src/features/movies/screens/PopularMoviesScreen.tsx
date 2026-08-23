// Phase 3: fetch via TanStack Query instead of manual useEffect/useState.
// Still no memoization, still plain FlatList/<Image>.

import { Ionicons } from "@expo/vector-icons";
import { FlashList } from "@shopify/flash-list";
import { useInfiniteQuery } from "@tanstack/react-query";
import { router } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import SearchBar from "@/features/search/components/SearchBar";

import { getPopular } from "../api/getPopular";
import MovieCard from "../components/MovieCard";

export default function PopularMoviesScreen() {
  // test counter — forces a re-render on tap, to watch what re-renders with it
  const [count, setCount] = useState(0);

  const { data, isLoading, error, fetchNextPage } = useInfiniteQuery({
    queryKey: ["movies", "popular"],
    queryFn: ({ pageParam }) => getPopular(pageParam),
    initialPageParam: 1,
    getNextPageParam: (lastPage) =>
      lastPage.page < lastPage.total_pages ? lastPage.page + 1 : undefined,
    staleTime: 60 * 1000,
  });

  // useMemo: only redo this work when `data` actually changes (new page fetched),
  // not on every render (e.g. tapping the test counter above).
  const movies = useMemo(() => {
    const allResults = data?.pages.flatMap((page) => page.results) ?? [];
    // Set-based dedupe: one pass instead of the old nested findIndex (O(n) not O(n^2)).
    const seenIds = new Set<number>();
    return allResults.filter((movie) => {
      if (seenIds.has(movie.id)) return false;
      seenIds.add(movie.id);
      return true;
    });
  }, [data]);

  // useCallback: same function reference across renders, not a new one each time.
  const handleEndReached = useCallback(() => {
    fetchNextPage();
  }, [fetchNextPage]);

  // useCallback: stable reference passed to every MovieCard, so React.memo can
  // actually skip re-rendering unchanged rows.
  const handlePressMovie = useCallback((id: number) => {
    router.push(`/${id}`);
  }, []);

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
        <Text style={styles.errorText}>
          Something went wrong: {error.message}
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.titleRow}>
        <Ionicons name="film-outline" size={26} color="#ffffff" />
        <Text style={styles.title}>Movies</Text>
      </View>
      <Pressable onPress={() => setCount(count + 1)}>
        <Text style={styles.title}>count: {count}</Text>
      </Pressable>
      <SearchBar />
      <FlashList
        data={movies}
        onEndReached={handleEndReached}
        onEndReachedThreshold={0.5}
        keyExtractor={(movie) => String(movie.id)}
        renderItem={({ item }) => (
          <MovieCard movie={item} onPress={handlePressMovie} />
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
});
