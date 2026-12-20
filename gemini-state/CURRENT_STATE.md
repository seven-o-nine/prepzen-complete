# PrepZen — Current App State

**Last Updated:** 2026-12-20 14:03 IST
**Live URL:** https://prepzen-e7649.web.app/
**GitHub Repo:** https://github.com/seven-o-nine/prepzen-complete
**Version:** v5.3 (Strict Track Isolation Across DSA, HLD/SE, DE, and LLD)

## Latest Change Applied
- **Request:** Apply the same strict track isolation and question expansion to DE, SE/HLD, and LLD tabs so each track only displays its own items.
- **Solution Applied:** Added `src/data/trackCatalogExtensions.ts` (CDC/Iceberg, Hive CBO, Data Contracts, Distributed Search, Notification Engine, Parking Lot, Pub/Sub), merged into `ALL_V5_QUESTIONS`, and verified per-track filtering in `PrepZenV5.tsx`.
