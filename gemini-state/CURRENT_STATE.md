# PrepZen — Current App State

**Last Updated:** 2026-12-20 13:36 IST
**Live URL:** https://prepzen-e7649.web.app/
**Project Path:** `/Users/shubamgupta/Documents/interview_prep/interview_app/prepzen-complete`
**Version:** v5 (Today, Tracker, Pomodoro, Universal Interactive DSA/HLD/DE/LLD, Rest & Recharge)

## Active Architecture & Files
- `src/main.tsx` — Mounts `<PrepZenV5 legacyTracker={<App />} />`
- `src/components/PrepZenV5.tsx` — Main workspace with top tabs: `Today`, `Tracker`, `Pomodoro`, `DSA`, `HLD`, `Data Eng`, `LLD`, `Rest`. Per-question stopwatch (`Start`, `End & Log`, `Reset (Distracted)`, `History`) and inner tabs (`1. Gemini Prompts` -> `2. Approach & Tricks` -> `3. Interactive Solution`).
- `src/data/v5Catalog.ts` — Universal catalog for DSA, HLD, DE, and LLD with Tier 1 -> Tier 2 -> Tier 3 progression and reusable interactive archetypes.
- `src/components/DsaVisualizer.tsx` — Synced Java code highlighter + step-by-step array/pointer execution trace, Brute -> Optimal switcher, drawbacks, and what-if notes.
- `src/components/SystemPlayground.tsx` — Animated SVG architecture canvas with moving packets, live telemetry, Traffic QPS slider (5k-200k), DB/Engine swapper, and Plug & Play component toggles.
- `src/components/RestHub.tsx` — 6-pill recovery hub: Breathe & Calm (Box, Physiological Sigh, 4-7-8), Speech & Vocab, Memory Gym, Quick Quiz, Design Shorts, and Sarcastic Memes.

## Latest Change Applied
- **Request:** Add automatic GitHub sync, pre-change repo status check, and a dedicated `gemini-state/` folder recording Gemini requests, changes, and current app state.
- **Solution Applied:** Created `gemini-state/CURRENT_STATE.md`, `gemini-state/changes/` logs, and wired auto-commit/push into the deployment script.
