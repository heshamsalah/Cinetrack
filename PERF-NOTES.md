# PERF-NOTES.md — Phase 4

## Perf Monitor (dev mode, physical Android device)

- JS FPS while scrolling fast: 55
- UI FPS while scrolling fast: 60 (stable)

## React DevTools Profiler

1 keystroke made 40-44 renders
- Once connected: `SearchBar` is tagged "Memo ⚡" — auto-memoized by the React
  Compiler already. Typical render cost: ~1.2ms.
- Typing one letter in search produces multiple small commits (setQuery, then
  isFetching flipping true/false) — consistent with the earlier console.log
  finding of ~2 renders per keystroke.
- The commit where search results first arrive is heavier (~8.9ms) because
  every result row (Pressable/Image/Text) mounts for the first time — expected,
  one-time cost, not a repeating problem on later keystrokes.
- Nothing outside SearchBar (the popular movies list) re-renders while typing —
  state is correctly isolated to SearchBar.

## Search request count

- No debounce yet: one network request per keystroke (confirmed via
  `console.log("fetching:", query)` in searchMovies.ts).
- Typing "interstellar" (12 letters): 12 requests — one per keystroke, confirmed.

## Cold start

- Time from tapping app icon to first movie appearing: ~2 seconds
- Several rows below the fold were already rendered at that point — expected
  FlatList behavior (it renders an initial batch of rows up front, not just row 1).

## Notes

- JS FPS (55) dips slightly below UI FPS (60) while scrolling — points to JS-thread
  work (un-memoized row renders, O(n²) dedupe in PopularMoviesScreen) as the likely
  cost, not native rendering. Matches Phase 5's target.
