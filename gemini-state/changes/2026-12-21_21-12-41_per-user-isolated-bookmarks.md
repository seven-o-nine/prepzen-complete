# Change Log: 2026-12-21_21-12-41

## Summary
- Created `src/components/UserBookmarksPanel.tsx` so every authenticated user (`@gmail.com` or Admin) has their own isolated bookmark vault with add, inline edit, move-track, delete, search, Export/Import JSON, and optional migration from `prepzen_bookmarks_v1`.
- Added real-time Firestore sync under `users/{uid}/bookmarks` with automatic `localStorage` fallback (`prepzen_bookmarks_user_<uid>`).
- Removed the previous `if (!auth.isAdmin)` blocker on personal bookmarks while keeping Admin gating on global/shared edits and Pomodoro project editing.
- Added `firestore.rules.bookmarks.example` without overwriting existing `firestore.rules`.
