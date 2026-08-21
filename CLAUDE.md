# CineTrack

A movie discovery + watchlist app (TMDB API) — my personal React Native learning project.
Goal: deliberately feel every RN performance problem, then fix it, one phase at a time.
I am new to React Native.

## Stack

- Expo SDK 57, React Native 0.86, React 19.2, TypeScript
- Expo Router (file-based routing) — routes live in `src/app/`
- New Architecture + Hermes (mandatory as of SDK 55, nothing to configure)
- TanStack Query for server state, Zustand for client state — never mix the two
- Reanimated v4 for animations

## Architecture — Vertical Slices

Code lives in `src/features/<name>/` (api, hooks, components, screens, types).
`src/app/` contains ONLY thin route files — no fetching, no business logic.
`src/shared/` is for things 2+ slices genuinely need — don't promote early.
A slice must never import another slice's internals.

## Rules for this project

- Follow my roadmap phase by phase. Don't add anything from a later phase early —
  e.g. no React.memo/useCallback before Phase 5, no FlashList before Phase 6.
- Explain what you changed and why in plain language — I'm learning, not just shipping.
- Keep changes scoped to the current phase's Definition of Done. Don't gold-plate.
- I test on a physical Android phone via Expo Go, not the web preview or a simulator.
