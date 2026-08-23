// Phase 5: debounced — query state updates instantly (for the TextInput),
// but the fetch waits 300ms after the last keystroke before firing.

import { useQuery } from "@tanstack/react-query";
import { Image } from "expo-image";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { searchMovies } from "../api/searchMovies";

export default function SearchBar() {
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");

  // Wait 300ms after the last keystroke before updating debouncedQuery.
  // Cleanup cancels the pending timer if `query` changes again first.
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query);
    }, 800);
    return () => clearTimeout(timer);
  }, [query]);

  const { data, isFetching } = useQuery({
    queryKey: ["search", debouncedQuery],
    queryFn: () => searchMovies(debouncedQuery),
    enabled: debouncedQuery.length > 0,
  });

  return (
    <View style={styles.container}>
      <TextInput
        value={query}
        onChangeText={setQuery}
        placeholder="Search movies..."
        placeholderTextColor="#ffffff88"
        style={styles.input}
      />

      {isFetching && (
        <ActivityIndicator color="#ffffff" style={styles.spinner} />
      )}

      {debouncedQuery.length > 0 && data && (
        <View style={styles.results}>
          {data.map((movie) => (
            <Pressable
              key={movie.id}
              style={styles.resultRow}
              onPress={() => router.push(`/${movie.id}`)}
            >
              <Image
                source={{
                  uri: `https://image.tmdb.org/t/p/w92${movie.poster_path}`,
                }}
                style={styles.poster}
                cachePolicy="memory-disk"
                placeholder="#720101"
                
              />
              <Text numberOfLines={2} style={styles.resultText}>
                {movie.title}
              </Text>
            </Pressable>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 12,
  },
  input: {
    backgroundColor: "#3a0a1a",
    color: "#ffffff",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
  },
  spinner: {
    marginTop: 8,
  },
  results: {
    marginTop: 8,
    gap: 8,
  },
  resultRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  poster: {
    width: 46,
    height: 69,
    borderRadius: 4,
  },
  resultText: {
    flex: 1,
    color: "#ffffff",
  },
});
