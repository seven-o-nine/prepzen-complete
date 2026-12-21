# Change Log: Full Cloud Firestore Database Backing & Security Rules

## Summary
- Deployed strict `firestore.rules` covering `users/{uid}/**` (owner-only `@gmail.com` / Admin) and shared catalog collections (`catalog/*`, `storageSystems/*`, `books/*/chapters/*`, public read + Admin-only write).
- Removed hardcoded client-side Admin password; replaced with real Firebase Auth (`VITE_PREPZEN_ADMIN_EMAILS` in `.env.local` + matching `firestore.rules` allowlist).
- Added `src/services/prepzenDb.ts`, `src/context/PrepZenDataContext.tsx`, and `src/components/DatabaseAdminPanel.tsx` (`DB & Sync` tab).
- Wired `StorageEncyclopedia`, `ScaleCalculatorTab`, `DbArchitectureStudio`, `BooksConceptsStudio`, `LatencyEndToEndStudio`, `PomodoroWatch`, `UserBookmarksPanel`, Behavioural progress, Flashcard mastery, and Quiz scores directly to Firestore.
