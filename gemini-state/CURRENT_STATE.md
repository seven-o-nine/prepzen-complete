# PrepZen Current State

- **Full Database Backing (Cloud Firestore):**
  - Shared catalog: `catalog/{meta,sdHandbook,scaleEstimation,dbCatalog,papersShelf,behavioural}`, `storageSystems/{id}` (19 docs), `books/ddia/chapters/{id}` (11 docs), `books/db-internals/chapters/{id}` (9 groups). Readable publicly, writable ONLY by verified Admin email in `firestore.rules`.
  - Per-user private data: `users/{uid}/{bookmarks,pomodoroProjects,pomodoroSessions,settings/timer,progress/learning,profile/meta}`. Strict owner-only read/write for `@gmail.com` or Admin accounts.
- **Auth (`src/context/AuthContext.tsx`):** Real Firebase Auth (Google `@gmail.com` + optional Email/Password Admin). Zero hardcoded passwords in client code.
- **DB Console (`src/components/DatabaseAdminPanel.tsx`):** New `DB & Sync` tab with live collection counts, 1-click **Seed Complete App Catalog**, 1-click **Migrate My Browser Data to DB**, and live Behavioural Bank CRUD editor.
- **Pomodoro Watch (`src/components/PomodoroWatch.tsx`):** Full Firestore sync for projects, session history log, and timer settings.
- **Preserved Module:** `src/components/RestHub.tsx`
