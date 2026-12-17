# ExtraTime — Project Memo

**Refreshed:** 17 December 2026  
**Repository snapshot:** `master` at `2760675` (`feat: add bank game mode components, hooks, and pages`)

## What the project is

ExtraTime is a browser-based football party/competition game built with Next.js 16, React 19, TypeScript, and Convex. Players use guest profiles (nickname and avatar) to play solo or multiplayer football game modes. The product is designed for English and Arabic, including RTL layouts.

## Current product surface

The home lobby exposes three game modes:

- **Snipe:** sealed-bid player drafting, with public matchmaking and private rooms.
- **Rank:** order five football answers by an official statistic in timed trivia duels; supports solo and multiplayer.
- **Bank:** answer football questions, choose when to bank streak points, and compete in solo or duel play.

Shared flows include guest identity, room codes, matchmaking, rematches, localized UI, live Convex updates, and responsive game hubs. The frontend is organized around Next.js routes, shared UI/hub components, feature-specific game components, and hooks. Convex owns game state, question/player data, mutations, queries, and scheduled timeout transitions.

## Current state and constraints

- The latest visible commit adds the Bank mode and its pages/components; recent history also shows substantial hub, room-creation, and Snipe work.
- The repository has a clear shared visual system and an existing Snipe hub design guide. Both English and Arabic dictionaries are present.
- This is a private app repository at version `0.1.0`; the codebase alone does not establish deployment health, real player activity, balance, or content accuracy.
- `npm` scripts provide development, build, lint, formatting, and Convex development commands. There is no test script or configured test framework in `package.json`; the two files under `scripts/` are one-off check scripts.

## Drawbacks and upgrade opportunities

### P0 — Close the public data-mutation surface

Several data seeding and maintenance operations are exported as ordinary Convex `mutation`s. In particular, `convex/seed/seedData.ts` exports `clearTableBatch`, which accepts an arbitrary table name and deletes batches of records; `convex/bank/seed.ts` exports question-seeding and deletion mutations. Ordinary public Convex mutations are callable by clients unless explicitly restricted. Move maintenance operations to internal functions or protect them with a trusted admin mechanism, and remove arbitrary table selection from any callable endpoint. Review all exports in `convex/seed`, `convex/bank/seed.ts`, `convex/rank`, and related data-ingestion modules before deployment.

### P1 — Enforce identity and game access consistently

- `convex/lib/auth.ts` only checks a session token when the guest record already has one. A legacy or malformed guest record without a token can therefore pass `verifyGuestSession` without proving possession of a session secret. Make a missing token fail closed and provide an explicit migration path for old records.
- Several state queries accept a game ID and guest ID (or no identity) and return game state without verifying the caller is a participant. The Bank question query intentionally withholds the answer key, but access and privacy boundaries should still be enforced server-side. Audit rank, bank, room, and rematch queries and return the minimum DTO each participant needs.
- `convex/schema.ts` sets `schemaValidation: false`. Turn schema validation on after checking historical data and correcting any incompatible records; this will catch data drift before it becomes a gameplay failure.

### P1/P2 — Make matchmaking and public queues scale safely

Queue implementations use different caps and semantics. Bank's public queue summary collects every waiting public game, while Rank caps at 100 and Snipe samples up to 50. Large or stale queues can make reactive queries expensive and displayed counts inconsistent. Add indexed freshness/status cleanup and bounded counts; use one shared queue policy across modes. Consider throttling room creation and deduplicating matchmaking requests under concurrent clicks.

### P2 — Improve content quality and operational confidence

- Bank and Rank depend on curated question data. Add editorial review, source/provenance, update cadence, duplicate checks, and coverage reporting for English/Arabic, categories, and difficulty. Keep answer keys inaccessible until a round resolves.
- Add automated tests for authorization, scoring, timer race conditions, stale scheduled jobs, matchmaking collisions, reconnects, and RTL/accessibility behavior. Add a CI check for type errors, lint, build, and a small set of end-to-end critical journeys.
- Add operational visibility: error reporting, queue/game completion metrics, abandoned-game rate, mutation latency, and scheduled-task failures. No monitoring or deployment configuration is evident from the files reviewed.
- Keep global metadata and structured data aligned with Snipe, Rank, and Bank.

## Suggested upgrade order

1. **Secure the backend:** disable or gate all seed/clear operations; fail closed on guest session checks; authorize game-state queries; enable schema validation with a safe data audit.
2. **Stabilize core loops:** add tests around each mode's primary game flow, concurrency, timers, reconnects, and abandoned rooms; establish CI build/lint/type-check gates.
3. **Harden live operations:** bound and unify public queue queries, expire stale waiting rooms predictably, add abuse throttles, and instrument matchmaking/game completion.
4. **Improve the player experience:** audit the three full journeys on mobile and Arabic RTL, ensure accessible keyboard/reduced-motion behavior, review game balance, and keep site metadata current.
5. **Set a content cadence:** review and source the football question/player data, then track freshness and localization quality.

## Source map

- Product routes: `src/app/`, especially `/snipe`, `/rank`, `/bank`, `/create-room`, and `/join-room`.
- Mode registry and theme: `src/config/games.ts`, `src/styles/theme.css`.
- Game backend: `convex/rooms`, `convex/auctions`, `convex/rank`, and `convex/bank`.
- Guest identity and authorization: `convex/guests`, `convex/lib/auth.ts`.
- Data and content: `convex/schema.ts`, `convex/seed`, `data/`.
- Existing design reference: `docs/design/snipe-hub-design-guide.md`.
