# PERF-NOTES.md — Phase 4 + Phase 5 + Phase 6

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

## Phase 5 — before/after

### PopularMoviesScreen (movie list)

- Before: `allResults`/`movies` (flatMap + dedupe) recalculated on every render,
  not just on new data — including renders unrelated to the list (e.g. typing in
  search). Dedupe used a nested `findIndex` inside `filter` — O(n²).
- Before: `renderItem` returned inline JSX — not a component, so nothing could be
  memoized. Every row rebuilt from scratch on every render, including rows whose
  movie data hadn't changed.
- After: `movies` computed inside `useMemo`, keyed on `data` — only recalculates
  on an actual new page fetch. Dedupe rewritten with a `Set` — one pass, O(n).
- After: row extracted to `MovieCard.tsx`, wrapped in `React.memo`. `onPress`
  passed down via `useCallback` so the memo comparison actually holds (stable
  prop reference). `onEndReached` also wrapped in `useCallback`.
- Verified in Profiler: typing in the search box (state change confined to
  SearchBar) no longer produces any `MovieCard` renders in the commit list —
  only SearchBar's own small subtree shows up. Before this fix, unrelated state
  changes could force the whole visible row set to re-render.

### SearchBar (debounce)

- Before: `onChangeText={setQuery}` fed directly into `useQuery`'s `queryKey`,
  so every keystroke fired a new network request. Typing "interstellar" (12
  letters) = 12 requests, confirmed via `console.log("fetching:", query)`.
- After: added a second `debouncedQuery` state, updated 300ms after the last
  keystroke via `useEffect` + `setTimeout` (cleanup cancels the pending timer on
  each new keystroke). `TextInput` still binds to the raw `query` (typing still
  feels instant); `useQuery` now keys off `debouncedQuery`.
- After: typing "interstellar" at normal typing speed produces 1 request (once
  typing pauses), down from 12 — confirmed via the same `console.log`.

### Takeaway

- The render-side fixes (memo, useCallback, useMemo) were "safe side" work —
  React Compiler was already auto-memoizing at the component level (see Phase 4
  notes on SearchBar), so on their own they weren't fixing a measured problem.
  They matter here because they created a component boundary (MovieCard) the
  compiler had nothing to memoize before, and because being explicit means the
  behavior doesn't silently depend on the compiler staying enabled.
- The debounce was the one fix Phase 4 actually measured as a real problem
  (12 requests for one search), and it's the one with a clear, verified fix.

## Phase 6 — FlashList

- Swapped `FlatList` → `FlashList` (`@shopify/flash-list` v2) in
  PopularMoviesScreen. v2 auto-measures items — no `estimatedItemSize` prop
  needed (that was a v1-only requirement).
- Skipped manual `FlatList` prop tuning (`initialNumToRender`,
  `maxToRenderPerBatch`, `windowSize`) — at ~20-40 items on screen, no
  observable difference either way; not worth the time at this list size.
- Measured after swap: JS FPS still 55, same as the Phase 4 baseline and
  same as before the swap. No measurable change from FlashList at this scale.
- Read on this: the 55 FPS ceiling was likely never the list virtualization
  to begin with — it predates all of Phase 5 and 6's fixes. Best guess (not
  confirmed): `Image` doing decode work on the JS thread, which is Phase 7's
  fix (`expo-image`). FlashList's real advantage shows on much longer lists
  (hundreds+ items) than this app currently has.
