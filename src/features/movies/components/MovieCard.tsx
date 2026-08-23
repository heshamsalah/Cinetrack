// Phase 5: extracted from PopularMoviesScreen's renderItem so it can be memoized.
// Phase 7: expo-image — right-sized URL (w185, not original), disk+memory cache,
// placeholder while loading, and prefetching the detail backdrop so the
// detail screen opens instantly when tapped.
import { Image } from "expo-image";
import { memo, useEffect } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { Movie } from "../types";

type Props = {
  movie: Movie;
  onPress: (id: number) => void;
};

function MovieCard({ movie, onPress }: Props) {
  // Prefetch the detail screen's backdrop while this card is on screen,
  // so tapping it feels instant instead of showing its own placeholder.
  useEffect(() => {
    if (movie.backdrop_path) {
      Image.prefetch(`https://image.tmdb.org/t/p/w780${movie.backdrop_path}`);
    }
  }, [movie.backdrop_path]);

  return (
    <Pressable style={styles.card} onPress={() => onPress(movie.id)}>
      <Image
        source={{
          uri: `https://image.tmdb.org/t/p/w185${movie.poster_path}`,
        }}
        style={styles.poster}
        cachePolicy="memory-disk"
        placeholder="#3a0a1a"
      />
      <View style={styles.cardInfo}>
        <Text numberOfLines={2} style={styles.cardText}>
          {movie.title}
        </Text>
        <Text style={styles.cardText}>⭐ {movie.vote_average.toFixed(1)}</Text>
      </View>
    </Pressable>
  );
}

// React.memo: skip re-render if `movie` and `onPress` didn't change.
export default memo(MovieCard);

const styles = StyleSheet.create({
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
