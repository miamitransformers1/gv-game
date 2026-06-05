# 12 — MVP Scope & Scaling Roadmap

## Guiding principle

> Build the **smallest version that still captures the vision** — a *playable foundation* — first.

The riskiest, most important question is: **is the core loop fun?** (allocate capital → instruct agents → leave → return to consequences). Everything in the MVP serves answering that question. Multiplayer, while the ultimate destination, is deliberately *deferred* until the loop is proven against AI — because if it isn't fun solo, multiplayer won't save it.

## MVP scope

The master prompt's MVP list, refined with our locked decisions:

**In the MVP:**
- **One player** (single-player, but on the real server-side persistent architecture from day one — no throwaway local prototype)
- **Persistent real-time world** (1 real day ≈ 1 game month) running while offline
- **Dynamic economy** (the core macro variables + at least 2–3 industry cycles)
- **Multiple industries** (start with ~4: e.g. Manufacturing, Software, Retail, Real Estate)
- **Business ownership** (start, grow, run companies; full company model)
- **Real-estate ownership** (the second asset class, to prove multi-asset allocation)
- **AI competitors** (tiered simulation; they act independently)
- **News system** (hybrid emergent/templated)
- **Financial statements**
- **Failure states** (bankruptcy, insolvency, debt collapse)
- **The agent/mandate system** — *included*, because it's the second core pillar and the whole offline loop depends on it. (Can ship with a small set of exec roles and mandate types.)
- **The check-in loop & screen** — the heartbeat

**Explicitly NOT in the MVP** (deferred to later phases):
- Multiplayer / shared economy / player communication
- The full asset menu (stocks, bonds, commodities, startups, land) — add after real estate proves the pattern
- Full breadth of all 8 industries
- Live meetings & negotiation UI
- LLM flavor narration (nice-to-have, not core)
- Deep reputation effects (basic reputation only)

> Rationale: the MVP is **single-player against AI, on multiplayer-ready architecture.** We prove the loop, then turn on humans.

## Scaling roadmap

```
  PHASE 0 — Foundations  (no gameplay yet)
    • Persistent tick-worker + Postgres + authoritative state
    • One company, one industry, the economy tick, save/load
    • Goal: the world runs, advances, and survives a restart.

  PHASE 1 — MVP / "Is the loop fun?"  (single-player vs AI)
    • Full company model · ~4 industries · real estate
    • Agent/mandate system · check-in loop & screen
    • AI competitors (tiered) · news · failure states
    • Goal: a player plays for weeks and feels the hook.

  PHASE 2 — Depth
    • Remaining asset classes (stocks, bonds, commodities, startups, land)
    • The spatial MAP — regions/zones/parcels, location-driven value &
      business performance, visible rival development (see doc 15)
    • All 8 industries · market cycles fully tuned
    • Richer events, information-imperfection (analyst confidence, forecast tracking)
    • Reputation effects with teeth
    • Goal: strategic variety; no dominant strategy.

  PHASE 3 — Multiplayer (the destination)
    • Shared economy / shards · server-authoritative for many players
    • Agent-to-agent async marketplace (the keystone)
    • Communication: inbox, structured proposals
    • PvP surface: hostile takeovers, poaching, price wars, bidding
    • Goal: the Rust feeling — other people are coming for you.

  PHASE 4 — Social & live
    • Scheduled live meetings · meeting delegation to CFO
    • Alliances, reputation among real players
    • Moderation infrastructure (block/report/anti-spam) hardened
    • Goal: player politics and emergent drama.

  PHASE 5 — Scale & live-ops
    • Sharding, performance, seasons/wipes (if adopted)
    • LLM flavor narration · leaderboards · long-tail content
    • Goal: a durable live game.
```

Each phase is shippable and answers a specific question before the next begins. We do not start Phase 3 until Phase 1 proves the loop is fun.

---

Next: what could go wrong, how we keep it balanced, and how it makes money — see [13 — Risk, Balancing & Monetization](13-risk-balancing-monetization.md).
