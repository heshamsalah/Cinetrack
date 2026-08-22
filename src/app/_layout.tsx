import { Stack } from "expo-router";

import { WatchlistProvider } from "@/features/watchlist/context/watchlist";

export default function RootLayout() {
  return (
    <WatchlistProvider>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="[id]" options={{ title: "Movie" }} />
      </Stack>
    </WatchlistProvider>
  );
}
