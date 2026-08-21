# CineTrack — Build Roadmap

This document tells you how to build **CineTrack**, one phase at a time. CineTrack is a movie discovery + watchlist app built on the free TMDB API. It exists for one reason: to make you feel every React Native performance problem before you fix it.

---

## How to use this document

Build strictly in order, **Phase 0 → Phase 12**. Each phase ends with a Definition of Done. Do not move on until every box is ticked — that rule is what stops you getting lost in the middle.

**The golden rule of the whole project:**

> **Never optimize before you've measured the pain.** You add `React.memo` after you've watched a card re-render 60 times a second in the Profiler. You add FlashList after FlatList drops frames on your own device. An optimization you added because you felt the jank is an optimization you understand forever. An optimization you added because a blog said so is cargo cult by Friday.

This is why Phase 4 is *only* measuring, and why Phases 1–3 deliberately build a slow app. Resist the urge to memo things early. If you optimize in Phase 1, the entire rest of this roadmap teaches you nothing.

Every phase below uses the same five headings so you always know where you are:

- **Goal** — the one thing this phase achieves
- **Build** — what you actually make
- **Why / Where / How** — for each new technology: why it exists, where it plugs into CineTrack, how you wire it in
- **Definition of Done** — the checklist to pass before moving on
- **Pitfalls** — the beginner traps to avoid

**A note on code snippets:** they are illustrative shapes, not copy-paste-ready production code, and APIs change. React Native, Expo, and Reanimated all move fast — pull the official docs at the moment you build that phase. Links are in §Resources.

**A note on routing:** this roadmap assumes **Expo Router** (file-based routing, built on React Navigation). If you use plain React Navigation instead, everything still applies — only the "where routes live" details change.

---

## Phase 0 — Setup & foundations

**Goal:** A clean, empty, version-controlled starting point, a working device/simulator, and a clear plan for the first three features.

**Build:**

- Install the toolbelt: Node.js, an editor, Git, Expo Go on your physical phone, and (optionally) Android Studio / Xcode for simulators.
- Create the app: `npx create-expo-app@latest cinetrack` with the TypeScript + Expo Router template.
- Get a free TMDB API key. Put it in `.env` (`EXPO_PUBLIC_TMDB_KEY=...`). Add `.env` to `.gitignore`.
- Create a Git repository. First commit: this roadmap, so your plan lives in the repo.
- Confirm it runs on a **real physical device**, not just a simulator. This matters more than anything else in this phase.
- Write down your first three slices on paper: **PopularMovies (list), MovieDetail, ToggleWatchlist**.

**Why / Where / How — physical device from day one**

- **Why:** Your laptop simulator has a desktop CPU and infinite memory. It will happily render a badly written list at 60fps and hide every problem this project is designed to teach you. A mid-range Android phone tells the truth.
- **Where:** Every phase from here. "It works" means "it works on the phone in your hand."
- **How:** `npx expo start`, scan the QR with Expo Go. If you own an older Android phone, use that one — the slower the better for learning.

**Definition of Done:**

- ☐ `node --version`, `npx expo --version`, `git --version` all work
- ☐ The default app runs on a **physical phone** over Expo Go
- ☐ You can call one TMDB endpoint (e.g. `/movie/popular`) successfully — even just `console.log` the JSON
- ☐ Your API key is in `.env`, and `.env` is gitignored
- ☐ Everything is committed to Git

**Pitfalls:**

- Spending a week on theming, fonts, and folder philosophy. Get it running and move on.
- Testing only on the iOS simulator. You will ship jank you literally cannot see.
- Committing your API key. Once it's in Git history, rotate it.

---

## Phase 1 — The core canvas

**Goal:** A working end-to-end app where you can browse movies, open one, and add it to a watchlist — **the dumb way**. Plain `fetch`, plain `useState`, plain `FlatList`, plain `<Image>`. Ugly and slow **on purpose**.

**Build:**

- A home screen that fetches `/movie/popular` in a `useEffect` and renders a `FlatList` of movie cards (poster + title + rating).
- A detail screen: tap a card → navigate → fetch `/movie/{id}` → show backdrop, overview, runtime, genres.
- A watchlist: a plain React Context holding an array of movie IDs, plus a "Add to watchlist" button on the detail screen and a third tab listing saved movies.
- Load the **full-size** TMDB poster URLs (`/original`). Yes, on purpose. You will feel this in Phase 7.
- No pagination yet — just the first page of results.

**Why / Where / How — Expo Router**

- **Why:** Navigation is not optional in a mobile app, and you need the routing seam in place before you can lazy-load screens (Phase 11). Expo Router maps files to routes, so your navigation structure is visible in your folder tree instead of hidden in a config object.
- **Where:** The `app/` directory. Every file there is a screen; `_layout.tsx` files define stacks and tabs.
- **How:** `app/(tabs)/_layout.tsx` defines your Tabs. `app/(tabs)/index.tsx` is Home, `app/(tabs)/watchlist.tsx` is the watchlist. `app/movie/[id].tsx` is the dynamic detail route. Navigate with `router.push(\`/movie/${id}\`)` and read the param with `useLocalSearchParams()`.

**Why / Where / How — the TMDB API**

- **Why:** You need a real dataset with thousands of items and heavy images. Fake data with 10 rows will never produce the problems you're here to solve.
- **Where:** It is your entire backend. CineTrack has no server of its own.
- **How:** `https://api.themoviedb.org/3/...` with your key. Images come from a separate host: `https://image.tmdb.org/t/p/{size}{path}`, where size is `w92`, `w185`, `w342`, `w500`, or `original`. Remember that list of sizes — Phase 7 is built on it.

**Definition of Done:**

- ☐ The home screen lists real movies from TMDB
- ☐ Tapping a card opens a detail screen showing that specific movie
- ☐ You can add and remove a movie from the watchlist, and the watchlist tab reflects it
- ☐ You have run it on a physical phone and **noticed something feels slow or janky** — write down what
- ☐ You have not used `React.memo`, `useCallback`, or `useMemo` anywhere yet

**Pitfalls:**

- Building 15 screens. Build exactly three. The canvas only needs to prove the pipe works end to end.
- "Optimizing while you go." That's the one thing this roadmap forbids. Slow is the curriculum.
- Putting fetch logic straight in components and then panicking about it. That's fine for now — Phase 2 cleans it up.

---

## Phase 2 — Vertical slices (the spine)

**Goal:** Re-shape your code so each feature is a self-contained slice, and your screens become thin.

**Build:**

- Reorganize into a `features/` folder, one folder per feature: `movies/`, `search/` (empty for now), `watchlist/`.
- Each slice owns everything it needs: `api/`, `hooks/`, `components/`, `types.ts`, and its own store if it has one.
- A `shared/` folder for genuinely cross-feature things only: the API client, the design tokens, generic UI primitives (`Text`, `Screen`, `Spinner`).
- Screens in `app/` become **thin** — they read route params and render one component from a slice. No fetching, no business logic.

**Why / Where / How — Vertical Slice Architecture in React Native**

- **Why:** The default RN tutorial layout (`components/`, `screens/`, `hooks/`, `utils/`) smears one feature across four folders — to change "watchlist" you touch five places, and every folder becomes a dumping ground. Slices keep everything for one feature in one folder, so the codebase screams what it does, and features stay independently deletable.
- **Where:** It's how your whole app is organized from now on. Every new feature in every later phase = a new slice.
- **How:** Target shape:

```
app/                          # routes only — thin
  (tabs)/_layout.tsx
  (tabs)/index.tsx            # renders <PopularMoviesScreen />
  (tabs)/watchlist.tsx
  movie/[id].tsx
features/
  movies/
    api/getPopular.ts
    api/getMovieDetail.ts
    hooks/usePopularMovies.ts
    components/MovieCard.tsx
    components/MovieGrid.tsx
    screens/PopularMoviesScreen.tsx
    types.ts
  watchlist/
    store.ts
    hooks/useIsWatchlisted.ts
    components/WatchlistButton.tsx
    screens/WatchlistScreen.tsx
shared/
  api/client.ts
  ui/
  theme/
```

- **The rule that keeps it honest:** a slice may import from `shared/`, but **never** from another slice's internals. If `watchlist` needs a `MovieCard`, that card has become shared — promote it to `shared/ui`, don't reach into `features/movies/components/`.

**Definition of Done:**

- ☐ Each feature lives in its own slice folder with everything it needs
- ☐ Every file in `app/` is under ~20 lines and contains no fetching or business logic
- ☐ No slice imports from another slice's internal folders
- ☐ You could delete `features/watchlist/` and the app would still compile except for its route
- ☐ Committed — this is your architectural baseline

**Pitfalls:**

- Recreating a giant shared `utils/` or `services/` dumping ground out of habit. Resist it; logic goes in the slice.
- Promoting things to `shared/` too eagerly. Wait until the second slice actually needs it. Duplication is cheaper than a wrong abstraction.
- Skipping this phase because "it's just folders." Every later phase assumes this structure.

---

## Phase 3 — TanStack Query (server state)

**Goal:** Delete every `useEffect`-plus-`useState` fetch you wrote, and meet the difference between *server state* and *client state*.

**Build:**

- Add TanStack Query and wrap the app in a `QueryClientProvider`.
- Convert `usePopularMovies` and the detail fetch into `useQuery`.
- Convert the popular list to `useInfiniteQuery` and add infinite scroll — now your list is hundreds of items, not twenty. **This is what makes the rest of the roadmap bite.**
- Set a deliberate `staleTime`, and be able to say why you chose it.
- Add a search slice: a text input calling `/search/movie`. No debounce yet — type fast and watch the network tab catch fire. That pain is the setup for Phase 5.

**Why / Where / How — TanStack Query**

- **Why:** Data from a server isn't really *your* state — it's a cached copy of someone else's state. Hand-rolling that means writing loading flags, error flags, refetch logic, cache invalidation, and de-duplication in every hook, badly. TanStack Query is that code, written once and correctly.
- **Where:** It owns everything that comes from TMDB. It does **not** own your watchlist or your filter UI — that's client state, and it belongs to Phase 8's store. Keeping that line sharp is the real lesson of this phase.
- **How:** One `queryClient` at the app root. Each slice exposes a hook wrapping `useQuery({ queryKey, queryFn })`. Query keys are arrays that describe the data: `['movies','popular']`, `['movie', id]`, `['search', term]`. For pagination, `useInfiniteQuery` with `getNextPageParam` returning the next page number, and `fetchNextPage()` on the list's `onEndReached`.

**Why / Where / How — `staleTime`**

- **Why:** By default TanStack Query treats data as stale immediately, so it refetches on every remount and every screen focus. On mobile — where users leave and return to screens constantly — that's a lot of pointless network calls and a lot of loading spinners on data that hasn't changed.
- **Where:** Per query, based on how fast that data actually changes in the real world.
- **How:** TMDB's popular list changes maybe daily; movie details essentially never change. So something like `staleTime: 5 * 60 * 1000` for lists and much longer for a movie's details. The discipline: **pick the number from how the data behaves, not by copying a tutorial.** Then verify — navigate away and back, and confirm no refetch fires.

**Definition of Done:**

- ☐ No `useEffect` in your app does data fetching any more
- ☐ Infinite scroll works; you can scroll to 200+ movies
- ☐ Navigating to a detail screen and straight back does **not** trigger a refetch, and you can explain why
- ☐ Search works and returns results
- ☐ You watched search fire a request per keystroke and wrote down how many requests "interstellar" produced

**Pitfalls:**

- Copying a `staleTime` from a blog post. Justify your number or don't set one.
- Putting the watchlist into TanStack Query because it's convenient. It's local state; it has no server. Keep the line clean.
- Unstable query keys (e.g. including a new object literal each render). The key must be serializable and stable.

---

## Phase 4 — Measure (the phase everyone skips)

**Goal:** Learn to *see* the problems, before fixing a single one. This is CineTrack's equivalent of deliberately triggering a bug — it is the highest-value hour in the project.

**Build:** Nothing. You add no features and fix nothing. You only observe and write down numbers.

**Why / Where / How — the RN performance monitor & the two threads**

- **Why:** React Native runs your JavaScript on one thread and renders the UI on another. A stutter caused by too much JS work and a stutter caused by too much layout work look identical to your eye but need completely opposite fixes. Until you can tell them apart, every optimization you make is a guess.
- **Where:** Shake your device → **Show Perf Monitor**. Two FPS numbers appear: **UI** and **JS**.
- **How:** Scroll the list hard and watch. If **JS FPS** collapses while UI holds → you're doing too much work in JavaScript (bad re-renders, heavy computation) → Phases 5, 6, 11 fix it. If **UI FPS** collapses → too much rendering/layout/image decoding → Phases 6, 7, 9 fix it.

**Why / Where / How — React DevTools Profiler**

- **Why:** "This feels slow" is not actionable. "Typing one character in the search box re-renders 47 `MovieCard`s" is.
- **Where:** Wrapped around your list and search screens.
- **How:** `npx react-devtools`, connect to the running app, open the **Profiler** tab, enable **"Highlight updates when components render"**. Now type one letter into search and watch the entire screen flash. That flash is the whole reason Phase 5 exists. Record a profile while scrolling and read the flamegraph: which component is expensive, and how many times did it render?

**Definition of Done:**

- ☐ You can open the Perf Monitor and explain the difference between the UI and JS numbers
- ☐ You have connected React DevTools and recorded a profile while scrolling
- ☐ You have written down, in a `PERF-NOTES.md` in the repo: **(a)** JS/UI FPS while scrolling fast, **(b)** how many components re-render when you type one character in search, **(c)** the slowest component in your flamegraph, **(d)** time from tapping the app icon to the first movie appearing
- ☐ You have fixed **nothing**

**Pitfalls:**

- Skipping this phase because you "already know what's slow." You don't — that's exactly what makes it valuable.
- Measuring in dev mode only and taking the numbers as absolute. Dev builds are slower, and the JS bundle isn't minified. Numbers here are for **comparison** (before vs after), not for bragging.
- Not writing the numbers down. If they're not in the repo, you can't prove any later phase worked.

---

## Phase 5 — Render optimization (memoization + isolating state)

**Goal:** Stop unnecessary re-renders, and understand *why* each tool works — including when it does nothing.

**Build:**

- Wrap `MovieCard` in `React.memo`. Re-profile. Note whether it helped, and whether it helped as much as you expected.
- Discover why it probably **didn't** help: your `renderItem` and your `onPress` handler are new function instances on every render, so every card gets a "new" prop. Fix with `useCallback`.
- Move search input state **out** of the screen and into a small `SearchInput` component that owns its own text state and only calls the parent on a debounced value. Re-profile: the results list should now render zero times per keystroke.
- Add debounce (~300ms) to the search term before it hits the query key.
- Memoize any genuinely expensive derived value with `useMemo` — e.g. the "genre breakdown" of your watchlist.

**Why / Where / How — `React.memo`**

- **Why:** By default, when a parent re-renders, every child re-renders — even if its props are identical. With 200 movie cards on screen that's 200 wasted renders per keystroke. `React.memo` tells React: skip this child if its props are shallowly equal.
- **Where:** On leaf components rendered many times — `MovieCard` above all.
- **How:** `export default React.memo(MovieCard)`. Then verify in the Profiler that it actually stopped re-rendering. **It usually won't on the first try**, and that failure is the lesson: `React.memo` is only as good as the stability of the props you feed it.

**Why / Where / How — `useCallback` / `useMemo`**

- **Why:** In JavaScript, `{} !== {}` and `() => {} !== () => {}`. A fresh function or object prop defeats `React.memo` completely. `useCallback` gives you the same function identity across renders; `useMemo` does the same for computed values.
- **Where:** `useCallback` on every handler passed down into a memoized card. `useMemo` on expensive computations and on object/array props.
- **How:** `const handlePress = useCallback((id) => router.push(\`/movie/${id}\`), [])`. Watch out: `useCallback` is useless if its dependency array changes every render — check the deps too. And `useMemo` on a trivial calculation costs more than it saves; only reach for it when the Profiler says the work is real.

**Why / Where / How — isolating input state**

- **Why:** State lives at the component that holds it, and updating it re-renders that component and everything below. If your search text lives on the screen component, then **every character you type re-renders the entire results list**. Memoization is a patch for this; moving the state is a cure.
- **Where:** The search screen — and later any form or filter panel.
- **How:** `SearchInput` owns `const [text, setText] = useState('')`. It debounces and calls `onSearch(debouncedText)`. The screen holds only the committed search term. The heavy sibling — the results list — no longer re-renders while you type at all.

**Definition of Done:**

- ☐ Typing one character in search re-renders `SearchInput` and nothing else (verified in the Profiler, not guessed)
- ☐ Search fires roughly one network request per pause, not per keystroke
- ☐ Scrolling the list does not re-render already-rendered cards
- ☐ You can explain **why** `React.memo` alone didn't fix the card, in your own words
- ☐ `PERF-NOTES.md` has before/after numbers for this phase

**Pitfalls:**

- Wrapping everything in `useCallback`/`useMemo` "to be safe." Every hook has a cost and clutters the code; measured wins only.
- Memoizing a component whose props change every render anyway — pure ceremony, zero benefit.
- Debouncing the network call but not the query key, so the UI still thrashes. Debounce the value that flows downstream.

---

## Phase 6 — FlashList (the list layer)

**Goal:** Replace FlatList with FlashList, tune both properly, and understand what virtualization actually does.

**Build:**

- First, tune your **FlatList** deliberately and measure each prop's effect: `initialNumToRender`, `maxToRenderPerBatch`, `windowSize`, `removeClippedSubviews`, `keyExtractor`. Change one, measure, write it down.
- Then swap in **FlashList** and measure again.
- Add `getItemType` to distinguish card types if your grid has headers or ad rows.
- Make list items fixed-height. Measure the difference this alone makes.

**Why / Where / How — virtualization & the FlatList props**

- **Why:** Rendering 500 movie cards means 500 native views, and memory dies. Virtualization renders only what's near the viewport and recycles the rest. The tuning props control the tradeoff between "blank space while scrolling fast" and "too much work per frame."
- **Where:** Your popular grid, search results, and watchlist.
- **How:** `initialNumToRender` = roughly how many fit on one screen (bigger = slower first paint). `maxToRenderPerBatch` = items rendered per batch while scrolling (bigger = fewer blanks, more jank). `windowSize` = how many screens' worth to keep mounted (bigger = smoother, more memory). `keyExtractor` must return a **stable, unique** id — never the array index, or recycling breaks in ways that look like ghosts.

**Why / Where / How — FlashList**

- **Why:** FlatList unmounts and remounts components as you scroll. FlashList **recycles** them — it reuses the same mounted component and swaps its data, which is dramatically cheaper. This is closer to how native lists have always worked.
- **Where:** Drop-in for every FlatList in the app.
- **How:** Install `@shopify/flash-list` and swap the component. Give it `estimatedItemSize` (measure one card's real height — don't guess). Use `getItemType` when rows have different shapes so FlashList recycles like-for-like. Because components are recycled, **local state inside a row is a bug source** — a row that keeps its own `useState` may show the previous movie's state. Derive row state from props or from the store instead.

**Definition of Done:**

- ☐ You have measured FlatList tuned vs untuned, and FlashList vs FlatList — three sets of numbers in `PERF-NOTES.md`
- ☐ Fast-scrolling shows no (or dramatically fewer) blank cells
- ☐ `keyExtractor` uses the movie ID, never the index
- ☐ You can explain recycling vs unmounting in one sentence
- ☐ No row component holds local `useState` that could leak across recycled rows

**Pitfalls:**

- Cranking `windowSize` to 21 "for smoothness" and OOM-crashing on a low-end Android.
- A wildly wrong `estimatedItemSize` — FlashList will warn you in dev; listen to it.
- Nesting a FlashList inside a ScrollView. Use the list's own `ListHeaderComponent` instead.

---

## Phase 7 — expo-image (the image layer)

**Goal:** Fix what is almost certainly your app's single biggest performance problem: images.

**Build:**

- Swap every `<Image>` for `expo-image`.
- Fix the URLs at the source: cards get `w185` or `w342`; the detail backdrop gets `w780`; nothing in a list ever gets `original` again.
- Add `cachePolicy="memory-disk"`.
- Add placeholders — TMDB gives you nothing, so use a solid colour or a blurhash — plus a short `transition`.
- Prefetch the detail-size backdrop when a card becomes visible, so the detail screen opens instantly.
- Re-measure UI FPS while scrolling, and measure app memory before/after.

**Why / Where / How — resizing at the source**

- **Why:** A `/original` TMDB poster can be 2000px wide and several MB. Displayed in a 120px-wide card, the device downloads all of it, decodes all of it into memory, then throws 97% away. Twenty of those on screen is hundreds of MB of decoded bitmaps — this is what actually kills the UI thread and triggers OOM crashes on Android.
- **Where:** Every image URL you build. Make it impossible to get wrong: one helper, used everywhere.
- **How:** `posterUrl(path, 'w185')` in `shared/api/images.ts`, with the size as a typed union so a wrong value won't compile. **This one change will beat every other optimization in this roadmap combined** — which is the real lesson: measure first, because the biggest win is rarely the cleverest technique.

**Why / Where / How — expo-image**

- **Why:** RN's built-in `Image` has weak caching and no built-in placeholder/transition story. `expo-image` wraps mature native libraries (SDWebImage / Glide) with real memory + disk caching, blurhash placeholders, and smooth transitions.
- **Where:** Every image in the app.
- **How:** `<Image source={uri} placeholder={blurhash} contentFit="cover" transition={200} cachePolicy="memory-disk" />`. `memory` is fast but dies with the app; `disk` survives restarts; `memory-disk` gives you both and is what you want for posters. Use `Image.prefetch(url)` to warm the cache ahead of navigation.

**Definition of Done:**

- ☐ No `/original` image URL is loaded anywhere in a list
- ☐ All images go through one typed URL helper
- ☐ Cards show a placeholder and fade in, never a white flash
- ☐ Scrolling back up shows cached images instantly, with no re-download
- ☐ Memory usage while scrolling is measurably lower than in Phase 4 — number recorded
- ☐ Opening a detail screen shows the backdrop immediately thanks to prefetch

**Pitfalls:**

- Requesting a big image and "fixing" it with `resizeMode`. The download and decode already happened; you saved nothing.
- Caching aggressively during development and then debugging a stale image for an hour. Know how to clear the cache.
- Prefetching everything. Prefetch what's about to be visible, not the whole catalogue.

---

## Phase 8 — Zustand + splitting contexts (client state)

**Goal:** Move the watchlist off Context and onto a store with selectors, and understand exactly why Context re-renders everything.

**Build:**

- First, prove the problem: with the watchlist still in Context, open the Profiler, toggle one movie, and watch every consumer re-render.
- Split your remaining contexts by change frequency: `ThemeContext` (changes almost never) must not sit in the same provider as anything that changes often.
- Move the watchlist into a Zustand store.
- Consume it with **narrow selectors**: a card asks `useWatchlist(s => s.ids.has(movie.id))` — a boolean — not the whole array.
- Persist the watchlist so it survives app restarts.
- Re-profile the toggle: only the affected card should re-render.

**Why / Where / How — why Context re-renders everything**

- **Why:** Context has no concept of "which part of the value you care about." When the provider's value changes, **every** consumer re-renders, even one that only reads a field that didn't change. For a watchlist consumed by 200 cards, one toggle re-renders 200 cards.
- **Where:** Any context whose value changes during normal use.
- **How:** Two mitigations: split contexts so rarely-changing data (theme) lives apart from frequently-changing data, and memoize the provider `value` so it isn't a new object every render. Both help. Neither gives you selectors — which is why you're adding a store.

**Why / Where / How — Zustand with selectors**

- **Why:** A store lets a component subscribe to a *slice* of state. When the store changes, only components whose selected value actually changed re-render. That's the thing Context structurally cannot do.
- **Where:** All client state that isn't server data: watchlist, filters, sort order, UI preferences. Server data stays in TanStack Query — don't blur that line.
- **How:** `create()` a store with state + actions. Consume with a selector that returns the **narrowest possible value**: a boolean or a primitive, not an object. Returning `s => ({a, b})` creates a new object every time and re-renders always — either select primitives separately or use `useShallow`. Store the ids as a `Set` for O(1) lookups. Add `persist` with AsyncStorage (or MMKV) so the watchlist survives restarts.

**Definition of Done:**

- ☐ Toggling one movie re-renders only that card (verified in the Profiler)
- ☐ Every store consumer uses a selector returning a primitive or a shallow-compared value
- ☐ Theme lives in its own provider, separate from anything that changes often
- ☐ The watchlist survives a full app restart
- ☐ You can explain in one sentence why Context couldn't do this
- ☐ Nothing from TMDB lives in the Zustand store

**Pitfalls:**

- Selecting the whole store (`useWatchlist(s => s)`) — that's Context again with extra steps.
- Returning a fresh object/array from a selector without shallow comparison.
- Mirroring server data into the store "so it's easier." You've just created two sources of truth and a sync bug.

---

## Phase 9 — Reanimated & the UI thread

**Goal:** Understand why some animations stutter and others don't, by building the same animation twice.

**Build:**

- Build a parallax backdrop header on the detail screen with the **Animated** API and `useNativeDriver: true`.
- Then deliberately animate something the native driver **can't** handle (e.g. `width`, or a layout-affecting property) and watch it stutter — while your JS thread is busy.
- Rebuild the parallax with **Reanimated**: `useAnimatedScrollHandler` + `useAnimatedStyle`.
- Add an animated "add to watchlist" heart (spring scale + colour) with Reanimated.
- Add a swipe-to-remove gesture on the watchlist using `react-native-gesture-handler`.
- Prove it: run something heavy on the JS thread (a long loop) *while* animating both versions. Reanimated keeps moving. The old one freezes.

**Why / Where / How — the two threads, again**

- **Why:** By default, an animation driven from JavaScript sends a new value across the JS↔native bridge on every frame. If the JS thread is busy — fetching, parsing, rendering a list — the frames don't arrive and the animation stutters. This is the single most common cause of "React Native feels cheap."
- **Where:** Every animation and gesture in the app.
- **How:** `useNativeDriver: true` ships the whole animation to the native side up front — but only works for `transform` and `opacity`, never for layout properties like `width`, `height`, or `top`. That limitation is exactly why Reanimated exists.

**Why / Where / How — react-native-reanimated**

- **Why:** Reanimated runs your animation logic *itself* on the UI thread, so it can animate anything and respond to gestures with zero JS involvement, no matter how busy JavaScript is.
- **Where:** The parallax header, the watchlist heart, swipe gestures, any shared-element transition.
- **How:** `useSharedValue` holds the animated value. `useAnimatedStyle` computes styles **on the UI thread** — code inside it is a worklet and must not touch normal JS state. `useAnimatedScrollHandler` feeds scroll position in without a single JS render. To call back into JS from a worklet, use `runOnJS`.

**Definition of Done:**

- ☐ The parallax header holds 60fps while the JS thread is deliberately blocked
- ☐ The old Animated version visibly stutters under the same load — you have seen both
- ☐ You can list what `useNativeDriver` can and cannot animate, without looking it up
- ☐ Swipe-to-remove works and feels native
- ☐ You can explain what a worklet is in your own words

**Pitfalls:**

- Reading React state inside `useAnimatedStyle`. That's a different thread — use shared values.
- Forgetting `runOnJS` when a gesture needs to call a store action.
- Animating `width`/`height` when a `scaleX` transform would do.

---

## Phase 10 — Effects hygiene & lifecycle

**Goal:** Make sure nothing you start ever outlives the screen that started it.

**Build:**

- Audit **every** `useEffect` in the app. Any that subscribes, listens, times, or fetches must return a cleanup function.
- Add an `AppState` listener that pauses background work when the app goes to the background — with cleanup.
- Add a keyboard listener on the search screen — with cleanup.
- Abort in-flight search requests when the term changes or the screen unmounts (`AbortController`, wired into TanStack Query's `signal`).
- Use `useFocusEffect` for work that should only run while a screen is focused — remember that in a tab navigator, screens **stay mounted** when you switch tabs.
- Prove a leak first: subscribe without cleanup, navigate back and forth ten times, and watch the listener fire ten times per event.

**Why / Where / How — cleanup functions**

- **Why:** A subscription without cleanup keeps a reference to a dead component. Navigate back and forth twenty times and you have twenty live listeners all firing, all holding memory, and often a `setState` on an unmounted component. This is the classic slow leak that only shows up after ten minutes of real use — precisely the kind of bug you never catch by reloading the app every thirty seconds in development.
- **Where:** Every effect that starts something: `addEventListener`, `setInterval`, `setTimeout`, socket connects, animation loops, geolocation watchers.
- **How:** The effect returns the teardown. `useEffect(() => { const sub = AppState.addEventListener('change', h); return () => sub.remove(); }, [])`. The mental rule: **if the effect starts something, the return statement stops it. No exceptions — even if it "seems harmless."**

**Why / Where / How — `useFocusEffect` vs `useEffect`**

- **Why:** In a tab or stack navigator, leaving a screen doesn't unmount it. `useEffect` cleanup won't fire when you switch tabs, so background work keeps running on a screen nobody is looking at.
- **Where:** Anything expensive that should stop when the user looks away — polling, video, heavy animation loops.
- **How:** `useFocusEffect(useCallback(() => { start(); return () => stop(); }, []))`. The `useCallback` is required, not optional.

**Definition of Done:**

- ☐ Every effect that subscribes returns a cleanup function — you have checked all of them, one by one
- ☐ Navigating in and out of a screen 10 times does not multiply listener calls (verified with a log)
- ☐ Search requests abort when the term changes
- ☐ Background work stops when the app is backgrounded or the screen is blurred
- ☐ You reproduced a listener leak on purpose before fixing it

**Pitfalls:**

- Assuming a tab screen unmounts when you switch away. It doesn't.
- An empty dependency array on an effect that closes over changing values — a stale-closure bug hiding behind correct-looking cleanup.
- Cleaning up an interval but not the `setState` that its callback fires.

---

## Phase 11 — Deferred work & lazy screens

**Goal:** Make the app *feel* fast by controlling **when** work happens, not just how much.

**Build:**

- Build a "My Stats" screen that computes a genre breakdown, decade distribution, and average rating over your entire watchlist. Make the computation genuinely heavy (loop over a large synthetic watchlist). Watch it freeze the UI on navigation.
- Fix it three different ways and compare:
  1. `InteractionManager.runAfterInteractions` — let the navigation animation finish first.
  2. Chunking — process 50 items per frame instead of 5,000 at once.
  3. `useDeferredValue` / `startTransition` — mark the expensive update as low priority.
- Defer non-critical work past first paint on the home screen: render the movie grid first, then load "genres" and "trending" after.
- Lazy-load the heavy screens (Stats, Settings) so they aren't evaluated at startup.

**Why / Where / How — InteractionManager**

- **Why:** JavaScript is single-threaded. A 300ms computation started during a screen transition freezes that transition — and a frozen animation feels far more broken than a slightly later result. Users forgive waiting; they don't forgive stutter.
- **Where:** Any expensive work triggered by navigation or a gesture.
- **How:** `InteractionManager.runAfterInteractions(() => { ...heavy... })` queues your work until animations settle. Show a skeleton meanwhile. Combine with chunking so even the deferred work doesn't block a frame.

**Why / Where / How — lazy screens in Expo Router**

- **Why:** Remember the distinction: in React Native there is **no code-splitting over the network** — the entire JS bundle ships with the app at install. "Lazy" here means *when the module is evaluated and the screen is mounted*, not when it's downloaded. Evaluating 30 screen modules at startup still costs real milliseconds before your first pixel.
- **Where:** Screens the user may never open: Stats, Settings, About.
- **How:** Expo Router already defers mounting until you navigate. What you additionally control is module evaluation: keep heavy imports (chart libraries, date libraries) **inside** the screen that needs them, so requiring them doesn't happen at boot. `React.lazy` + `Suspense` works too. And for tab navigators, confirm tabs are lazy so tab 3 isn't mounted before it's opened.

**Definition of Done:**

- ☐ Navigating to Stats no longer freezes the transition animation
- ☐ You implemented all three deferral approaches and wrote down how each felt
- ☐ Home screen shows movies before secondary sections load
- ☐ Heavy imports are not evaluated at app startup — verified
- ☐ You can explain why "lazy loading" means something different in RN than on the web

**Pitfalls:**

- Deferring everything until it feels laggy in a new way. The goal is smooth, not late.
- Chunking with `setTimeout(0)` in a way that starves the queue — use `requestAnimationFrame` or `InteractionManager`.
- Assuming `React.lazy` reduces your bundle size in RN. It doesn't. It only changes evaluation timing.

---

## Phase 12 — Hermes, bundle & startup

**Goal:** Attack the number the user notices first: time from tapping the icon to seeing a movie.

**Build:**

- Confirm Hermes is enabled (it's the default on modern Expo — confirm rather than assume).
- Make a **production build** and re-run every measurement from Phase 4. Compare dev vs prod.
- Inspect the bundle with `expo-atlas` and find your three fattest dependencies.
- Kill or shrink them: swap `moment` for `date-fns` or native `Intl`; import `lodash/debounce` instead of all of `lodash`; drop anything you added and stopped using.
- Move remaining heavy imports behind lazy requires.
- Add a proper splash screen and hide it only when the first meaningful content is ready.
- Write the final before/after table in `PERF-NOTES.md`.

**Why / Where / How — Hermes**

- **Why:** Hermes is a JS engine built for React Native. It precompiles JavaScript into bytecode at **build** time, so the app doesn't parse and compile your whole bundle at **launch** time. That's a large, direct cut to startup, plus lower memory.
- **Where:** The engine your entire app runs on.
- **How:** Default in current Expo/RN — verify with `global.HermesInternal != null`. Note that Hermes makes profiling different: use the Hermes sampling profiler, and remember `console.log` is expensive in a way you should test rather than assume.

**Why / Where / How — bundle inspection**

- **Why:** In RN, bundle size costs you **parse and evaluate time at every cold start**, plus download size on OTA updates. And the biggest offenders are almost never your own code — they're one convenience import you made in week one.
- **Where:** Everything in `package.json` and every top-level import.
- **How:** `npx expo-atlas` gives you a visual treemap of what's in the bundle and who pulled it in. Sort by size, look at the top three, ask whether each is worth its weight. Prefer named/deep imports over whole-library imports.

**Definition of Done:**

- ☐ Hermes confirmed enabled, in code, not by assumption
- ☐ You have a production build and prod-vs-dev numbers for every Phase 4 metric
- ☐ You can name your three largest dependencies and justify each one staying
- ☐ At least one dependency removed or slimmed, with the size delta recorded
- ☐ Cold start to first movie is measurably faster than Phase 4 — number in `PERF-NOTES.md`
- ☐ `PERF-NOTES.md` contains a complete before/after table across all phases

**Pitfalls:**

- Optimizing bundle size before render performance. It's usually the smaller win — which is why it's last.
- Judging performance from a dev build. Dev is always slower; only prod numbers are real.
- Removing a dependency without checking what still imports it.

---

## Appendix A — The endgame (optional final boss)

Once Phase 12 is done, you have a fast, well-architected app. To go further:

1. **Offline-first.** Persist the TanStack Query cache to MMKV so the app opens with content and zero spinners with no network.
2. **Optimistic updates.** Watchlist toggles apply instantly and roll back on failure.
3. **New Architecture.** Enable Fabric + TurboModules and re-run all your measurements. You'll finally understand what "the bridge" was.
4. **Write a native module.** One small one. It permanently changes how you think about what RN actually is.
5. **EAS Build + OTA updates.** Ship it to a real device that isn't yours.

Do this only after Phase 12. Every item here assumes you can already measure.

---

## Appendix B — Master checklist

- ☐ **Phase 0** — Setup, TMDB key, physical device
- ☐ **Phase 1** — Core canvas (list + detail + watchlist, deliberately slow)
- ☐ **Phase 2** — Vertical slices
- ☐ **Phase 3** — TanStack Query + infinite scroll + staleTime
- ☐ **Phase 4** — **Measure** (Perf Monitor, Profiler, `PERF-NOTES.md`)
- ☐ **Phase 5** — React.memo + useCallback/useMemo + isolated input + debounce
- ☐ **Phase 6** — FlatList tuning → FlashList
- ☐ **Phase 7** — expo-image, sized URLs, cache policy, placeholders, prefetch
- ☐ **Phase 8** — Split contexts → Zustand with selectors + persistence
- ☐ **Phase 9** — Native driver vs Reanimated, gestures, UI thread
- ☐ **Phase 10** — useEffect cleanup, AppState, abort, useFocusEffect
- ☐ **Phase 11** — InteractionManager, chunking, defer past first paint, lazy screens
- ☐ **Phase 12** — Hermes, production build, bundle audit, startup time
- ☐ **Appendix A** — offline-first / New Architecture (optional)

---

## Resources (pull current versions when you reach each phase)

**Core**
- React Native docs → reactnative.dev — especially the **Performance** and **Optimizing Flatlist Configuration** pages
- Expo docs → docs.expo.dev
- Expo Router → docs.expo.dev/router
- TMDB API → developer.themoviedb.org/docs

**Per phase**
- TanStack Query → tanstack.com/query — read the "Important Defaults" page before setting any `staleTime`
- FlashList → shopify.github.io/flash-list
- expo-image → docs.expo.dev/versions/latest/sdk/image
- Zustand → github.com/pmndrs/zustand — read the selectors + `useShallow` docs
- Reanimated → docs.swmansion.com/react-native-reanimated
- Gesture Handler → docs.swmansion.com/react-native-gesture-handler
- expo-atlas → github.com/EvanBacon/expo-atlas

**Filter tip:** prefer resources dated **2024–2026**. Expo Router, Reanimated 3/4, FlashList 2, and the New Architecture have all shifted recently, and older tutorials will have you writing deprecated code.

---

**End of Build Roadmap.** Build in order, tick every Definition of Done, and never optimize something you haven't measured.
