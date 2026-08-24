// Phase 11, fix 3/3: startTransition. Marks the heavy stats update as LOW
// PRIORITY so React keeps other, urgent updates (like the counter below)
// instantly responsive while it's pending. Note: startTransition alone
// doesn't chunk work — it's combined with fix 2's chunked computation
// underneath, since that's what actually stops any single call from
// blocking. Tap the counter while "Crunching numbers…" is showing — it
// should respond immediately, proving this screen isn't frozen at all.

import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState, useTransition } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { computeStatsChunked, Stats } from "../utils/computeStats";
import { generateFakeWatchlist } from "../utils/generateFakeWatchlist";

const WATCHLIST_SIZE = 5000;

export default function StatsScreen() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [progress, setProgress] = useState(0);
  const [isPending, startTransition] = useTransition();
  // demo only — tap while stats are computing to prove this stays instant
  const [count, setCount] = useState(0);

  useEffect(() => {
    startTransition(() => {
      const movies = generateFakeWatchlist(WATCHLIST_SIZE);
      computeStatsChunked(movies, setStats, (done) => setProgress(done));
    });
  }, []);

  const isLoading = isPending || !stats;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.titleRow}>
        <Ionicons name="stats-chart-outline" size={26} color="#ffffff" />
        <Text style={styles.title}>My Stats</Text>
      </View>
      <Text style={styles.meta}>
        Based on {WATCHLIST_SIZE.toLocaleString()} movies (synthetic)
      </Text>

      <Pressable style={styles.counterButton} onPress={() => setCount(count + 1)}>
        <Text style={styles.counterText}>
          Tap me while loading — count: {count}
        </Text>
      </Pressable>

      {isLoading ? (
        <View style={styles.loading}>
          <ActivityIndicator color="#ffffff" />
          <Text style={styles.meta}>
            Crunching numbers… ({progress.toLocaleString()}/
            {WATCHLIST_SIZE.toLocaleString()})
          </Text>
        </View>
      ) : (
        <>
          <Text style={styles.sectionTitle}>Average rating</Text>
          <Text style={styles.value}>{stats.averageRating.toFixed(2)} / 10</Text>

          <Text style={styles.sectionTitle}>Genre breakdown</Text>
          {stats.genreBreakdown.map((row) => (
            <Text key={row.genre} style={styles.row}>
              {row.genre}: {row.count}
            </Text>
          ))}

          <Text style={styles.sectionTitle}>Decade distribution</Text>
          {stats.decadeDistribution.map((row) => (
            <Text key={row.decade} style={styles.row}>
              {row.decade}s: {row.count}
            </Text>
          ))}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: "#200109",
  },
  content: {
    paddingTop: 60,
    paddingHorizontal: 16,
    paddingBottom: 40,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 4,
  },
  title: {
    fontSize: 28,
    fontWeight: "600",
    color: "#ffffff",
  },
  meta: {
    color: "#aaaaaa",
    marginBottom: 16,
  },
  counterButton: {
    backgroundColor: "#3a0a1a",
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginBottom: 16,
  },
  counterText: {
    color: "#ffffff",
  },
  loading: {
    marginTop: 8,
    alignItems: "center",
    gap: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#ffffff",
    marginTop: 16,
    marginBottom: 4,
  },
  value: {
    fontSize: 20,
    color: "#f5c518",
  },
  row: {
    color: "#ffffff",
    paddingVertical: 2,
  },
});
