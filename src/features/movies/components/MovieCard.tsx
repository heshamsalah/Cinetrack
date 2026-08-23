// Phase 5: extracted from PopularMoviesScreen's renderItem so it can be memoized.
import { memo } from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";

import { Movie } from "../types";

type Props = {
  movie: Movie;
  onPress: (id: number) => void;
};

function MovieCard({ movie, onPress }: Props) {
  return (
    <Pressable style={styles.card} onPress={() => onPress(movie.id)}>
      <Image
        source={{
          uri: `https://image.tmdb.org/t/p/original${movie.poster_path}`,
        }}
        style={styles.poster}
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
