# 14 — Step-by-Step Development Plan

A concrete build order. Each step produces something testable. **No code begins until this design is reviewed and approved** (the master prompt's standing rule).

## Step 0 — Project setup & decisions
- [ ] Review and sign off on this design document set.
- [ ] Confirm the provisional time rate (1 day ≈ 1 game month) as the starting value.
- [ ] Lock the MVP industry list (proposed: Manufacturing, Software, Retail, Real Estate).
- [ ] Set up the repo, TypeScript monorepo (sim / server / client packages), CI, and Supabase project.

## Step 1 — The world that runs (Phase 0)
- [ ] Postgres schema for: world, economy_state, one `companies` row, `financial_statements`.
- [ ] The **tick worker**: seeded RNG, advance one game-day, persist transactionally, resume after restart.
- [ ] Economy macro variables with damped/bounded coupling + mean reversion (start with rates, inflation, consumer confidence, credit).
- [ ] **Milestone:** the world ticks forward on its own, survives a restart, and produces a coherent economic time series. *No player yet.*

## Step 2 — One company, one player, the financial core (Phase 1a)
- [ ] Full company model: revenue/expenses/payroll/debt/cash → financial statements each period.
- [ ] Player + holding company; found and run one company.
- [ ] Basic client: portfolio view + a single company screen + the economy dashboard.
- [ ] **Milestone:** start a company, watch it earn/lose money over game-months, read its statements.

## Step 3 — The check-in loop (Phase 1b — the make-or-break)
- [ ] `actions_log` + `decisions_pending` + the **check-in screen**.
- [ ] Capital allocation: invest, expand, take/pay debt, hold cash.
- [ ] Failure states: bankruptcy/insolvency/debt collapse, with gradual telegraphed decline.
- [ ] **Milestone:** the full loop is playable solo — allocate, leave, return to a changed company, decide. **Gut-check: is this fun?** If no, iterate here before anything else.

## Step 4 — Agents & mandates (Phase 1c)
- [ ] `agents` (exec roles) + `mandates` + the escalation gate.
- [ ] Execs act autonomously within mandates; actions tagged with their driving mandate; escalations surface.
- [ ] Trust/control/attention tuning; per-exec autonomy ceilings.
- [ ] **Milestone:** you can leave the game running and your CFO keeps the company alive on your rules. The offline loop works.

## Step 5 — Multiple industries + real estate (Phase 1d)
- [ ] Industry profiles for the ~4 MVP industries; real-estate asset class.
- [ ] Multi-company holding view; allocate capital *across* the portfolio.
- [ ] **Milestone:** meaningful capital-allocation choices between different-shaped opportunities.

## Step 6 — AI competitors + news (Phase 1e — completes the MVP)
- [ ] Tiered simulation (Tier 1/2/3) + AI owner agents with strategy archetypes.
- [ ] Event generation + hybrid news (conditions → templated headlines that imply decisions).
- [ ] **Milestone:** a living world with independent rivals and emergent news. **MVP complete** — playtest for retention and fun over real weeks.

## Step 7 — Depth (Phase 2)
- [ ] Remaining asset classes; all 8 industries; full market cycles.
- [ ] Information imperfection (analyst confidence, disagreement, tracked accuracy).
- [ ] Reputation with real effects.
- [ ] Monte-Carlo balancing harness; tune for no-dominant-strategy.

## Step 8 — Multiplayer (Phase 3)
- [ ] Server-authoritative multi-player; shared economy / shards.
- [ ] Agent-to-agent async marketplace (the keystone).
- [ ] Communication inbox + structured proposals.
- [ ] PvP surface: hostile takeovers, poaching, price wars, competing bids.

## Step 9 — Social, live & scale (Phases 4–5)
- [ ] Scheduled live meetings + CFO meeting delegation.
- [ ] Moderation (block/report/anti-spam) hardened.
- [ ] LLM flavor narration; leaderboards; seasons/wipes if adopted.
- [ ] Sharding, performance, live-ops.

---

## The one rule above all
**Step 3 is the whole project's pivot.** If the check-in loop isn't fun against a single company, no amount of economy depth, AI, or multiplayer will fix it. Build to that milestone fast, be honest about the answer, and only then commit to the rest.

---

← Back to the [index](README.md).
