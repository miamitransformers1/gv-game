# 11 — Technical Architecture, Tech Stack & Database Schema

## The defining technical requirement

The world runs **24/7 on a server, for all players, whether or not they're online.** This single fact drives every technical choice. It means:

- There must be an **always-on simulation process** (a "tick worker") — not just request/response web servers.
- The server is **authoritative**; clients only display state and submit intents. No client ever computes an outcome (fairness + anti-cheat).
- State must be **durable and reproducible** (seeded RNG, transactional writes) so the world survives restarts and stays debuggable.

This is why a purely serverless/static-hosting model (like the existing Miami Transformers Vercel setup) is **not sufficient** on its own — we need a long-running stateful service.

## Recommended tech stack

Chosen to match existing team familiarity (React + Supabase/Postgres) while meeting the always-on requirement.

| Layer | Recommendation | Why |
|-------|----------------|-----|
| **Language** | **TypeScript** end to end | One language for sim, server, and client; team already in the React/JS world |
| **Simulation worker** | Long-running **Node.js** service (containerized) | Hosts the tick loop; deploy on Fly.io / Railway / Render / a VPS — somewhere that runs *persistent* processes (not Vercel functions) |
| **API** | Node (Fastify/NestJS) + **WebSockets** | REST for actions, WS for live push (check-in updates, meeting rooms, notifications) |
| **Database** | **PostgreSQL** (Supabase) | Relational fits the financial/ownership graph; team already uses Supabase; row-level security for multiplayer |
| **Cache / queues** | **Redis** | Tick scheduling, transient market state, pub/sub for notifications, rate limiting |
| **Client** | **React** (web first) | Team familiarity; dashboards/data UI is React's sweet spot |
| **LLM (flavor only)** | Claude API, batched/cached | Narrate exec memos & news copy — *never* in the decision hot path (see [06](06-agents-and-mandates.md)) |
| **Auth** | Supabase Auth | Already in the team's toolkit |

> Note: this is a different and larger stack than the existing local/Vercel projects. The persistent simulation service is the new, essential piece.

## High-level architecture

```
   ┌────────────┐     WebSocket / REST      ┌─────────────────────┐
   │  React     │ ───────────────────────▶ │   API + WS Gateway   │
   │  client(s) │ ◀─────────────────────── │  (stateless, scaled) │
   └────────────┘     state & push          └──────────┬──────────┘
                                                        │
                          intents / reads               │ reads/writes
                                                        ▼
   ┌──────────────────────┐   tick events    ┌─────────────────────┐
   │  SIMULATION WORKER    │ ───────────────▶ │     PostgreSQL       │
   │  (always-on)          │ ◀─────────────── │  (authoritative      │
   │  • economy tick       │   load/persist   │   world state)       │
   │  • agent decisions    │                  └─────────────────────┘
   │  • tiered AI sim      │                            ▲
   │  • deal matching      │        ┌─────────┐         │
   │  • event generation   │ ◀────▶ │  Redis  │ ────────┘
   └──────────────────────┘         └─────────┘
        scheduled ticks            cache · queues · pub/sub
```

### The tick loop (heart of the server)
On each scheduled tick (one game-day; ~48 min real time at the provisional rate):
1. Advance macro economy variables (damped, bounded — see [03](03-economic-simulation.md)).
2. Update Tier-1 companies in full; Tier-2 in reduced form; Tier-3 statistically (see [07](07-ai-competitors.md)).
3. Run agent/exec decisions against mandates; execute autonomous actions; queue escalations.
4. Match outstanding deals/proposals between agents (the async marketplace).
5. Generate events & news from resulting conditions (see [09](09-news-events-uncertainty.md)).
6. Persist state transactionally; push notifications for escalations.

Ticks must be **idempotent and resumable** — if the worker restarts mid-tick, it recovers from the last committed state.

## Database schema (core tables)

Simplified; types/constraints omitted for readability.

```
players
  id · auth_id · display_name · created_at · age (game) · cash
  reputation · status

holding_companies
  id · owner_player_id → players · name · founded_at(game)
  consolidated_cash · net_worth_cached

companies
  id · name · industry · sim_tier (1|2|3)
  owner_type (player|ai) · owner_holding_id → holding_companies (nullable)
  ai_owner_agent_id → agents (nullable)
  cash · debt · revenue_run_rate · expenses_run_rate
  reputation · market_share · growth_rate
  customer_satisfaction · employee_satisfaction · health_score

financial_statements        -- periodic snapshots per company
  id · company_id → companies · period(game) · income · balance · cashflow (jsonb)

assets                       -- non-operating holdings
  id · holding_id → holding_companies · type (real_estate|stock|bond|land|commodity|startup_stake|cash)
  quantity · cost_basis · current_value · metadata (jsonb)

liabilities
  id · holding_id → holding_companies · type (loan|mortgage|bond)
  principal · rate · term · covenants (jsonb)

agents                       -- executives, employees, AI owners
  id · role (cfo|coo|manager|engineer|sales|owner|...)
  employer_company_id → companies (nullable)
  competence · personality (jsonb) · hidden_traits (jsonb)
  autonomy_ceiling · comp (pay) · loyalty · status

mandates
  id · scope (holding|company) · scope_id
  rule_type · params (jsonb) · escalation_threshold · priority · active

actions_log                  -- "While You Were Away" feed
  id · actor_agent_id → agents · holding_id · company_id
  tick(game) · type · summary · mandate_id → mandates (nullable) · payload (jsonb)

decisions_pending            -- escalations awaiting the player
  id · holding_id · created_tick · type · context (jsonb)
  options (jsonb) · expires_tick (nullable) · resolved

economy_state                -- one current row + history
  tick(game) · interest_rate · inflation · unemployment · credit_index
  consumer_confidence · business_confidence · variables (jsonb)

industry_state
  industry · tick · cycle_phase · aggregate_capacity · avg_margin · heat

events
  id · tick · scope · headline · body · source_conditions (jsonb) · decision_id (nullable)

deals                        -- proposals, negotiations, async marketplace
  id · from_agent_id · to_agent_id · type · terms (jsonb)
  status (proposed|countered|accepted|declined|executed) · created_tick

messages                     -- inbox / communications
  id · from_player_id · to_player_id · thread_id · body · proposal_deal_id (nullable) · sent_tick

meetings
  id · thread_id · scheduled_real_time · participants (jsonb)
  attendee_mode (self|delegated_cfo) · mandate_id (nullable) · status

regions                      -- spatial layer (Phase 2 — see doc 15)
  id · world_id → world · name · kind (metro|city|country)

zones                        -- districts within a region
  id · region_id → regions · type (residential|commercial|industrial|mixed|undeveloped)
  desirability · population · infrastructure_level · development_level
  cycle_phase · sim_tier (1|2|3)

parcels                      -- the ownable, buildable unit
  id · zone_id → zones · owner_type (player|ai|unowned)
  owner_holding_id → holding_companies (nullable) · owner_shell_label (nullable)
  development_state (vacant|building|operating)
  built_company_id → companies (nullable) · current_value · cost_basis
  -- physical development is publicly visible; owner_holding_id may be masked client-side

land_transactions            -- buy/sell/transfer history for the registry
  id · parcel_id → parcels · from_owner · to_owner · price · tick

world / shards
  id · seed · created_at · current_tick · config (jsonb)
```

### Schema notes
- **Seed + current_tick on the world** make the simulation reproducible and resumable.
- **`sim_tier` on companies** is the hook for tiered simulation; only Tier 1 carries full financial detail, Tier 3 may be backed by `industry_state` aggregates rather than individual rows.
- **`actions_log` and `decisions_pending`** are exactly what the check-in screen reads from.
- **`mandates` → `actions_log.mandate_id`** is what lets every autonomous action show "why" (the traceability rule from [10](10-user-interface.md)).
- **`agents`** is one table for your execs, ordinary employees, and AI company owners — same model everywhere (keeps the design coherent, [07](07-ai-competitors.md)).

## Server model (how it maps to Rust)

The mental model is **Rust's server model**: not one giant global server, but **many independent worlds**, each an always-on authoritative simulation of one economy that runs whether or not players are logged in. A **"world" = a Rust server**; our **"sharding" = Rust's many-servers**. Players belong to a world; when one is full, you spin up another.

**Key differences from Rust (they favor us):**
- Rust's heavy cost is real-time physics/combat (~30+ updates/sec/player), forcing a ~250-player cap. Our heavy cost is a slow **economic tick** (~once per game-day ≈ every 48 min real time), so **one world holds far more players**, and the tiered simulation keeps per-tick cost bounded as it grows.
- Rust **wipes** weekly/monthly. A decades-long financial life argues for **long-lived worlds** instead (optional "seasonal" worlds aside — see [12](12-mvp-and-roadmap.md)).

**Inside one world** (a refinement over Rust's monolith):
- **One authoritative simulation worker per world** runs the tick — single writer to the shared economy, so no race conditions on who bought what (the Rust "one server = one world" part).
- **Stateless connection/API servers scale horizontally** in front of it, so thousands can connect.
- **Durable Postgres + Redis state** (not in-memory-only like Rust) makes worlds crash-survivable and ticks resumable — more robust, which matters more for money than for a shack.

This is the concrete reason the project can't run on serverless/Vercel-style hosting: the sim worker is a **long-running, stateful, always-on process**, exactly like a Rust server.

## Worlds, players & persistence

- **Each world is a self-contained economy** — its own prices, land market, companies, and rivals. An empire in World A does not exist in World B; nothing crosses over.
- **Account is global; progress is per-world.** One login/identity, friends list, and cross-world leaderboards — but your companies, land, and net worth live in a single world (the MMO "realm/server" model, à la WoW/OSRS, plus Rust's always-on-while-offline and an EVE-style shared economy).
- **Worlds are long-lived and retain every player's empire indefinitely** (no wipe), running 24/7 whether the owner is online or not.

### Fate of inactive / churned players (a feature, not a problem)
A never-wiped world accumulates empires forever, including from players who quit. Handled by reusing existing systems:
- **Offline:** execs keep running the business on the last-set mandates (the normal core loop).
- **Long-term dormant / churned:** the empire **converts into an AI-owned entity** — slides down the simulation tiers, runs on the standard AI agent model, can decline/go bankrupt, and becomes an **acquisition target** for active players. Churn becomes content (a dormant conglomerate ripe for a hostile takeover) at no extra cost.

## Scale & sharding

Because a world retains everyone and never resets, its population only grows — so **admission is capped even though retention is permanent.** A world admits new players up to a cap (expanding via regions to stay dense as it fills); once comfortably full, new players seed a fresh world. A single world also has a practical population limit. We first **grow a world by adding regions** to keep it dense (see [15 — Expansion model](15-geography-and-land.md)); beyond a comfortable cap we **shard** into parallel worlds (each its own economy), routing new players to a fresh world that starts as one metro. Cross-world play is out of scope for early versions. See [12 — Scaling Roadmap](12-mvp-and-roadmap.md).

---

Next: what we build first, and in what order — see [12 — MVP & Roadmap](12-mvp-and-roadmap.md).
