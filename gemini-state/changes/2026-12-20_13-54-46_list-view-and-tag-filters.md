# Change Log — 2026-12-20 13:54 IST

## Gemini Request
Complete list view for track questions, isolated single-question tab on click, plus search, sort, and tag filters (Blind 75, LeetCode 180).

## Solutions Applied
- Created `src/data/questionTags.ts` with `inferTags()` for `blind-75`, `leetcode-180`, `core`, `hld`, `de`, and `lld`.
- Updated `src/components/PrepZenV5.tsx` so clicking a track opens a full searchable/sortable list and clicking a question opens it alone with a **Back to List** button.
