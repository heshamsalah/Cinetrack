// Phase 11: deliberately unoptimized — computed fresh on every render,
// right in the render body, no useMemo, no deferral. Navigate here and
// watch the screen transition freeze. Fixed 3 ways in the next steps.

import { Ionicons } from "@expo/vector-icons";
import { ScrollView, StyleSheet, Text, View } from "react-native";

import { computeStats } from "../utils/computeStats";
import { generateFakeWatchlist } from "../utils/generateFakeWatchlist";

const WATCHLIST_SIZE = 5000;

export default function StatsScreen() {
  const movies = generateFakeWatchlist(WATCHLIST_SIZE);
  const stats = computeStats(movies);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.titleRow}>
        <Ionicons name="stats-chart-outline" size={26} color="#ffffff" />
        <Text style={styles.title}>My Stats</Text>
      </View>
      <Text style={styles.meta}>
        Based on {WATCHLIST_SIZE.toLocaleString()} movies (synthetic)
      </Text>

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
