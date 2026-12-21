# PrepZen Current State

- **Active Mode:** Minimal Bookmarking App + Rest & Recharge Hub
- **Entry Point:** `src/main.tsx` mounts `<PrepZenV5 />`
- **Active Tabs:** `DSA`, `HLD`, `Data Eng`, `LLD`, `Rest`
- **Storage:** Client-side `localStorage` (`prepzen_bookmarks_v1`) — starts completely empty.
- **Preserved Module:** `src/components/RestHub.tsx` (unchanged entertainment & recovery hub).
- **Removed from UI:** Today, Tracker, Pomodoro, question catalog, DsaVisualizer, SystemPlayground, and per-question timers.
