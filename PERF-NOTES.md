# PERF-NOTES.md — Phase 4

## Perf Monitor (dev mode, physical Android device)
- JS FPS while scrolling fast: 55
- UI FPS while scrolling fast: 60 (stable)

## React DevTools Profiler
- First few attempts couldn't connect (stuck on "Loading React Element Tree",
  Profiler tab greyed out). Fixed by closing react-devtools + Expo Go fully,
  starting `npx react-devtools` first, then reopening the app so it connects
  from boot instead of attaching mid-session.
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
- Typing "interstellar": [fill in exact count from the fetching: log lines]

## Cold start
- Time from tapping app icon to first movie appearing: ~2 seconds
- Several rows below the fold were already rendered at that point — expected
  FlatList behavior (it renders an initial batch of rows up front, not just row 1).

## Notes
- JS FPS (55) dips slightly below UI FPS (60) while scrolling — points to JS-thread
  work (un-memoized row renders, O(n²) dedupe in PopularMoviesScreen) as the likely
  cost, not native rendering. Matches Phase 5's target.
