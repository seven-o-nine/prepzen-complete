# PrepZen — Current App State

**Last Updated:** 2026-12-20 14:00 IST
**Live URL:** https://prepzen-e7649.web.app/
**GitHub Repo:** https://github.com/seven-o-nine/prepzen-complete
**Version:** v5.2.2 (Strict Track Isolation — DSA Tab Contains Only DSA)

## Latest Change Applied
- **Request:** Remove HLD/DE/LLD items and tags from the DSA tab so each track shows only its own questions.
- **Solution Applied:** Updated `src/data/questionTags.ts` and `src/components/PrepZenV5.tsx` to enforce `q.track === activeTrack`, reset `tagFilter` on tab switches, and restrict DSA tag pills to `blind-75`, `leetcode-180`, and `core`.
