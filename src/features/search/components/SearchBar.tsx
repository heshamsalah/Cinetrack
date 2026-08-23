// Phase 3: search feature, deliberately unoptimized.
// No debounce yet — one request fires per keystroke on purpose.

import { useQuery } from "@tanstack/react-query";
import { router } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Image,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { searchMovies } from "../api/searchMovies";

export default function SearchBar() {
  const [query, setQuery] = useState("");

  const { data, isFetching } = useQuery({
    queryKey: ["search", query],
    queryFn: () => searchMovies(query),
    enabled: query.length > 0,
  });

  return (
    <View style={styles.container}>
      <TextInput
        value={query}
        onChangeText={setQuery}// every keystroke triggers a new search request
        placeholder="Search movies..."
        placeholderTextColor="#ffffff88"
        style={styles.input}
      />

      {isFetching && (
        <ActivityIndicator color="#ffffff" style={styles.spinner} />
      )}

      {query.length > 0 && data && (
        <View style={styles.results}>
          {data.map((movie) => (
            <Pressable
              key={movie.id}
              style={styles.resultRow}
              onPress={() => router.push(`/${movie.id}`)}
            >
              <Image
                source={{
                  uri: `https://image.tmdb.org/t/p/original${movie.poster_path}`,
                }}
                style={styles.poster}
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
