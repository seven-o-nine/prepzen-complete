# PrepZen

A calm daily interview-preparation app for a Senior Data & Backend Engineer. React 18 + TypeScript + Vite 7 + Tailwind CSS 3 + Firebase Auth and Firestore. Firebase remains configured for `prepzen-e7649`.

## Run

Use Node 22.12 or later and Bun.

```bash
bun install --frozen-lockfile
bun run dev
bun run test
bun run build
bun run preview
```

For npm, use `npm install`, `npm run dev` and `npm run build`. The committed Bun lockfile is the reproducible installation path. Tests use Bun.

## Included

- Seven sections: Today, All Questions, Data Eng (6 YoE), DE System Design, Brain Gym, Learning Vault, Add & Settings.
- 108 initial questions: the uploaded 87-question catalog, compatible starter additions, 12 production DE scenarios and eight DE architectures. Stable IDs are retained and duplicate IDs/titles are not added.
- Exactly one daily focus: due seven-day revision first, then in-progress work, then a deterministic daily pick. A completed catalog has a calm empty state.
- Status, study time, autosaved notes, seven-day revision, four-part spoken cue cards and three copyable Gemini prompts. Prompt text is generated locally: there are no AI API calls.
- Google and email/password sign-in, name on signup, password-reset email and local-only guest use.
- Personal profiles, preferences, progress, revision dates, completed resources and scores use account-specific Firestore document paths and local cache keys. Signing out remounts a fresh personal state. Guest data is not automatically imported into accounts.
- Day/week and hour/day scheduling with recalculated readiness estimates, streaks, sage light and forest dark themes.
- 30-second arithmetic sprint, 2.5-second digit recall, rapid systems quiz and flip-flashcard mastery.
- All 15 supplied learning links, with search and personal completion.
- Title-or-link question entry and validated remote JSON feeds that only append new questions. Feeds must permit browser CORS access; there is no arbitrary URL server proxy.
- Independent error boundaries and recoverable network/storage messages.

## Firebase setup and deployment — owner action required

The Firebase web configuration is a public client identifier, not an administrative credential. Security depends on your deployed Firestore rules and enabled providers.

1. In Firebase Console → Authentication → Sign-in method, enable **Google** and **Email/Password**.
2. In Authentication → Settings → Authorized domains, allow your actual hosted app domain and localhost for local testing.
3. Ensure Firestore is available. Review `firestore.rules`, which permit owner-only personal document access, authenticated catalog reads and validated create-only catalog writes. Existing catalog updates and deletes are denied.
4. Deploy the reviewed rules and app using your own Firebase account:

```bash
bun run build
npx firebase-tools login
npx firebase-tools deploy --only firestore:rules,hosting
```

The supplied `firebase.json` serves `dist` and rewrites app paths to `index.html`. This repository does not include any service-account keys or Firebase administrator credentials. Deployment has not been performed by this implementation.

Document paths:

```text
questions/{questionId}
users/{uid}/profile/main
users/{uid}/settings/main
users/{uid}/brain_stats/main
users/{uid}/progress/{questionId}
```

The bundled starter catalog is available without a database seed. New questions are locally cached and added to the cloud catalog when allowed. Catalog additions are shared between signed-in users; private notes and progress are not.

## Offline and storage behavior

Guest use stays in the browser and is not an account backup. Signed-in changes are cached under the authenticated user's key with pending field patches, then debounced to Firestore. Pending changes retry after reconnect and on the next visit. Cloud reads have a bounded wait and fall back to local data. A cloud failure is labeled as pending rather than reported as saved.

If browser storage is blocked or full, the page remains usable but reports that device persistence is unavailable. Keep the page open until the problem is resolved; clearing browser data removes local guest progress and unsynced changes. Progress edits use merge writes, never a shared progress document. Concurrent editing of the same field across devices is last-write-wins; this is not a collaborative editor.

Remote feeds accept a question array or `{ "questions": [...] }`, at most 5,000 entries and 2 MB. Each question needs a title and recognized track; missing prompt/cue content is filled with local templates. Existing IDs and normalized track/title pairs are skipped. Invalid links and unsupported URL schemes are rejected.

## Verification

Verified in this implementation:

- 25 focused Bun tests for daily priority, date boundaries, schedule calculations, non-destructive merging, title derivation, safe defaults, isolated local keys, scoring and mastery.
- Successful TypeScript check and Vite production build.
- Browser interaction checks across all seven sections: guest notes/time/revision persistence, prompt copying, search/filtering, 12 + 8 scenario collections, resource completion, preferences, question additions, mocked JSON feed merging, flashcard mastery, quiz scoring, real 2.5-second recall and real 30-second arithmetic timing.
- Light/dark themes, 390px mobile layout without page overflow, guest exit and no application runtime errors.

Still requires live owner verification: Google and email/password authentication, password reset delivery, deployed Firestore rules, signed-in writes/offline retry, cross-account denial and Firebase Hosting deployment. These were not claimed verified from source code alone. Resource lesson counts and latency estimates are supplied reference descriptions and rules of thumb, not newly audited facts.

Generated content: additional DE scenario wording and missing cue cards/prompts are authored templates based on the brief; replace wording with your own interview experience if desired. No existing account records or private progress were imported; the supplied progress export was empty.

## Delivery

This is a standalone Vite source repository, not a TanStack migration and not the live Lovable preview. Your existing `seven-o-nine/prepzen` starter is unchanged. Repository creation/upload is separate from website hosting and does not publish the app.
