# PrepZen — Current App State

**Last Updated:** 2026-12-20 13:48 IST
**Live URL:** https://prepzen-e7649.web.app/
**GitHub Repo:** https://github.com/seven-o-nine/prepzen-complete
**Version:** v5.1 (Expanded Blind 75 DSA Catalog + Undo Done + GitHub Sync)

## Latest Change Applied
- **Request:** Expand DSA questions beyond the initial few using Blind 75 / core problems, add a way to remove/undo Done status, and sync to GitHub.
- **Solution Applied:** Added `src/data/allV5Questions.ts` (70+ Blind 75 / core DSA problems merged with `v5Catalog.ts`), wired `ALL_V5_QUESTIONS` into `PrepZenV5.tsx`, and added an **Undo Done** button alongside the status selector.
