# PrepZen Current State

- **Auth (`src/context/AuthContext.tsx`):** Gmail-only Google Sign-In (`@gmail.com` enforced) + initial Admin username/password login (`VITE_PREPZEN_ADMIN_USER` / `VITE_PREPZEN_ADMIN_PASS`, defaulting to `admin` / `prepzen2026`).
- **Entry Point (`src/main.tsx`):** Cleanly wrapped `<PrepZenV5 legacyTracker={<App />} />` inside `<AuthProvider>...</AuthProvider>` (fixed TS1005/TS1381/TS1382).
- **Permissions & Per-User Storage:** Bookmarks are scoped per authenticated user (`prepzen_bookmarks_user_<uid>`) with load-before-save key guard (`loadedBookmarkKey`) so signing in or refreshing never wipes saved bookmarks. Write/edit actions (bookmarks & Pomodoro project edits) are gated to Admin.
- **Pomodoro Watch (`src/components/PomodoroWatch.tsx`):** Full-screen focus overlay on Start, drift-free timer, project tracking with editable progress/notes, synthesized Web Audio API completion sounds (Chime, Bell, Beep), and customizable timer settings.
- **Preserved Module:** `src/components/RestHub.tsx`
