// Phase 1: plain React Context holding an array of movie IDs.
// No persistence, no optimized re-renders — Phase 8 replaces this with
// Zustand once we've felt Context re-render everything on every toggle.

import { createContext, ReactNode, useContext, useState } from "react";

type WatchlistContextValue = {
  movieIds: number[];
  addToWatchlist: (id: number) => void;
  removeFromWatchlist: (id: number) => void;
};

const WatchlistContext = createContext<WatchlistContextValue | undefined>(undefined);

export function WatchlistProvider({ children }: { children: ReactNode }) {
  const [movieIds, setMovieIds] = useState<number[]>([]);

  function addToWatchlist(id: number) {
    setMovieIds([...movieIds, id]);
  }

  function removeFromWatchlist(id: number) {
    setMovieIds(movieIds.filter((movieId) => movieId !== id));
  }

  return (
    <WatchlistContext.Provider value={{ movieIds, addToWatchlist, removeFromWatchlist }}>
      {children}
    </WatchlistContext.Provider>
  );
}

export function useWatchlist() {
  const context = useContext(WatchlistContext);
  if (!context) {
    throw new Error("useWatchlist must be used within a WatchlistProvider");
  }
  return context;
}
