/**
 * Server entry point — SKELETON (Step 6).
 *
 * This package is laid out now so the architecture is visible, but it is not
 * wired up yet. The single-player loop currently runs entirely in the browser
 * client against the pure `@gv/sim` engine; we stand this server up when we
 * need the world to run 24/7 and persist (doc 11).
 *
 * Intended modules (to be added in Step 6):
 *
 *   src/
 *   ├── index.ts        ← this entry: boots worker + api
 *   ├── worker/         ← the always-on tick loop (one authority per world)
 *   │   ├── scheduler.ts    schedules ticks (~1 game-day / 48 min real time)
 *   │   └── runner.ts       loads world → sim.tick() → persists, idempotent
 *   ├── api/            ← REST (player intents) + WebSocket (live push)
 *   │   ├── rest.ts
 *   │   └── ws.ts
 *   ├── db/             ← Postgres (Supabase) access; schema in docs/11
 *   │   └── repo.ts
 *   ├── snapshot.ts     ← maps internal sim state → @gv/shared WorldSnapshot
 *   └── llm/            ← flavor-only narration (async, cached, off hot path)
 *
 * Tech (doc 11): Fastify + ws + Postgres (Supabase) + Redis. Hosted on a
 * persistent-process platform (Fly.io / Railway / Render) — never serverless.
 */

console.log(
  "[@gv/server] skeleton only — not yet implemented. " +
    "The game currently runs in the browser client (npm run dev). See BUILD_PLAN.md Step 6.",
);
