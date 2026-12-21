# Change Log: 2026-12-21_20-07-21

## Issue
Running `prepzen-auth-and-pomodoro.sh` produced TS1005/TS1381/TS1382 in `src/main.tsx:10` because `.replace("/>", "/></AuthProvider>", 1)` inserted `</AuthProvider>` after the inner `<App />` instead of after the outer `<PrepZenV5 ... />`.

## Fix
- Moved `</AuthProvider>` outside `<PrepZenV5 legacyTracker={<App />} />` in `src/main.tsx`.
- Added a `loadedBookmarkKey` guard in `src/components/PrepZenV5.tsx` so switching accounts (guest / Gmail / Admin) or refreshing never overwrites stored per-user bookmarks before loading them.
- Verified with `npx tsc --noEmit`, built, deployed to Firebase Hosting, and pushed to GitHub.
