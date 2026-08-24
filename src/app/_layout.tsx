import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";

import { WatchlistProvider } from "@/features/watchlist/context/watchlist";

const queryClient = new QueryClient();

export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <WatchlistProvider>
        <Stack>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="[id]" options={{ title: "Movie" }} />
          <Stack.Screen name="stats" options={{ title: "My Stats" }} />
        </Stack>
      </WatchlistProvider>
    </QueryClientProvider>
  );
}
