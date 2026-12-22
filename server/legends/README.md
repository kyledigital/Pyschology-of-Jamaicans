# Yard Legends

The shelf links to `/alive/yard-legends.html`. Each game calls `YardLegends.begin()` at the start and `YardLegends.finish(mode, value, evidence, targetId)` after a comparable result. A failed or offline board must never block the game. The leaderboard does not import older personal bests or submit a name automatically.

## Release

* Run `node --test server/legends/check.cjs` in a recent Node runtime with ESM detection. For database checks run `node server/legends/storage-check.cjs` with `@electric-sql/pglite@0.6.3` available in the test environment. The latter creates an isolated in-memory database with a test gate.
* On an approved release only, apply `schema.sql` to the same project as Yard Quiz Show. It depends on `proverb_private.gateway` and the existing server variables `PROVERB_SUPABASE_URL`, `PROVERB_SUPABASE_PUBLIC_KEY` and `PROVERB_GATE_KEY`. Keep the private schema out of the exposed API schemas. No service-role credential is needed.
* Deploy the static files and `api/yard-legends.js` together. Include the dynamic engine imports in the server bundle. Smoke test the board from the Arcade and a new solo round. Do not seed public scores. To roll back the UI and API, restore the prior build and preserve the database.
* The existing independent ranked competitions are unchanged. Friend games keep their original matchmaking. The new board never needs a room code.

## Privacy and fairness

A start request carries only a game ID. Players explicitly post a public alias, a single-use round ticket and game-specific evidence. The API derives a separate player ID per mode from a random browser token. Treat this token as a secret. Do not log request bodies, raw tokens, names, or network addresses. Scores, display names and opaque mode IDs persist. Post evidence is checked in memory. A daily keyed bucket limits submissions, and spent tickets expire after three hours on subsequent posts. A board keeps the current Jamaican week and all-time records, pruning stale weeks on the next submission. Removal deletes that browser's records for the chosen mode. Clearing local storage or rotating the gate key disconnects the browser from earlier posts.

Each weekly and all-time board exposes up to 100 names and scores in groups of ten. The submitting browser can also see its own rank, the total number of entries and the score just ahead. A change in rank at submission compares with the board opened immediately before the post. No account, cross-device tracking or extra score history is required.

Earlier tied scores stay ahead. Race times, hands and turns sort low to high. Other scores sort high to low. The API simulates fixed-step solo Dandy Shandy and Pushcart Derby rounds. Other results are checked from game-specific evidence and limits. Community scores are unsuitable for prizes or identity verification. A new game needs an explicit registry entry, scoring rules, a result hook and tests.
