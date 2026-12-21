# PrepZen Current State

- **Auth (`src/context/AuthContext.tsx`):** Gmail-only Google Sign-In (`@gmail.com` enforced) + Admin username/password login.
- **Per-User Bookmarks (`src/components/UserBookmarksPanel.tsx`):** Every signed-in user owns and manages their own isolated bookmarks across `DSA`, `HLD`, `Data Eng`, and `LLD` (add, edit, move tracks, delete, search, Export/Import JSON, optional one-click import of legacy browser bookmarks). Syncs in real time to Firestore (`users/{uid}/bookmarks`) for Gmail users with instant `localStorage` fallback (`prepzen_bookmarks_user_<uid>`).
- **Admin Permissions:** Editing shared/global configuration and Pomodoro projects stays restricted to Admin; personal bookmarks belong to each authenticated user.
- **Firestore Rules Sample:** See `firestore.rules.bookmarks.example` (merge into `firestore.rules` and run `firebase deploy --only firestore:rules`).
- **Pomodoro Watch (`src/components/PomodoroWatch.tsx`):** Full-screen focus overlay on Start, drift-free timer, projects, synthesized Web Audio sounds, and settings.
- **Preserved Module:** `src/components/RestHub.tsx`
