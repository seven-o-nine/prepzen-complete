# Architecture
- Keep this standalone app on React, TypeScript, Vite and Tailwind; it is delivered through GitHub rather than a Lovable framework migration.
- Retain Firebase Auth and Firestore; all personal documents and local caches are scoped by the authenticated user, with guest state separate.
- Keep study rules in the tested study module, shared question controls reusable, and games isolated with timer cleanup.
- Catalog refresh is append-only and must not overwrite existing questions or any personal progress.
- Do not introduce live AI calls for the locally generated Gemini prompt templates.
- Run `bun run test` and `bun run build` before delivering source changes. Never commit credentials, dependencies or build output.
