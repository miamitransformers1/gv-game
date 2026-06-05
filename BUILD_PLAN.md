# Build Plan — living implementation tracker

This is the **engineering** tracker (distinct from the design-phase plan in `docs/14`). It records the actual build order and current status. We work top-down, one slice at a time, keeping everything runnable at each step.

## Repository layout (the full target)

```
gv-game/
├── docs/                 ← design documentation (15 docs)
├── packages/
│   ├── sim/      ✅ built  ← pure, deterministic simulation engine (no I/O)
│   ├── shared/   🟡 stub   ← client/server contract types (DTOs)
│   ├── server/   🟡 stub   ← always-on tick worker + REST/WebSocket API
│   └── client/   ✅ built  ← React web app (what you see in the browser)
└── BUILD_PLAN.md
```

Status key: ✅ working · 🟡 scaffolded/stub · ⬜ not started

## Steps

### ✅ Step 1 — The world that runs (`sim`)
The pure deterministic engine. Economy tick (6 coupled, mean-reverting indicators), per-industry company financial loop, seeded RNG, `createWorld`/`tick`/`advance`. Headless runner. **Verified: alive, deterministic, type-clean.**

### ✅ Step 2 — See it in the browser (`client`)
Minimal React web app that runs the pure sim **in the browser** and renders a live dashboard (economy indicators + company cards, play/pause/step/speed). No server needed — the engine is pure, so the client can run it directly. *This is where you watch the game today.*

### 🟡 Step 3 — The business engine (REBUILT)  ← **the make-or-break loop**
**The earlier clicker version (ventures w/ fixed income + stock day-trading) was SCRAPPED** per the course-correction — it violated the no-guaranteed-outcomes / not-a-clicker pillars. Rebuilt **engine-first, industry-agnostic**:
- **Generic primitives** (no industry hardcoded): Company, Employee, Opportunity, Bid, Project, Market. Industries are **data** (`industry.ts`: consulting / logistics / software / construction — add one by adding a config object).
- **The core loop, proven headless:** opportunities appear → player & AI **bid** → contest **resolves over days** (price-dominant + reputation/sales edges + client subjectivity) → winner's contract **executes over time** with **uncertain** cost/overrun → profit or loss → **reputation** moves → repeat. No fixed income; you lose most bids; outcomes vary.
- **AI employees**: hire by role; **hiring takes 1–3 days**; **hidden competence** revealed through performance; salary is an ongoing cost; ops raises capacity + cuts overruns, sales improves win-odds.
- **Competition**: 18 AI companies across 4 industries bid against you and run their own projects — the economy lives without you.
- **Verified** (`npm run sim`): a believable rags-to-start story (bootstrap by undercutting → deliver → reputation 35→54 → hire → bigger contracts), deterministic, typecheck+build clean.
- **Minimal functional UI** at localhost (Company tab: cash/rep/team, hire, open opportunities w/ Aggressive/Fair/Premium bid, active contracts, story log; City tab demoted to "secondary"). Per direction: NO polish.

Still to build: negotiation/counteroffers, ownership/M&A (buy/sell companies, stakes, raise capital), more roles' effects, the city emerging from the economy. *Gut-check: is the bid→hire→deliver→reputation loop fun?*

### 🟡 Step 9 preview — the metropolitan-region map (isometric)
A large procedurally-generated **metropolitan region** (doc 15), rendered isometric on canvas with an **offscreen-cache** architecture (paint once, pan/zoom by blitting) for scale: **Port Harlow**, 120×84 = 10,080 tiles, ~1,000 buildings, **~50% open landscape** (ocean + bay, winding river, lake, mountains, forests, farmland, beaches). Organized into districts (downtown 34-floor core → commercial → residential sprawl → industrial → port) with a **road hierarchy** (interstates + beltway, arterials, local grids) and **landmarks** (airport w/ runways+terminals, port w/ cranes+docks, stadium). **Pan + zoom** (wheel/drag/buttons), district + company labels by zoom. Stylized procedural look. **Read-only.**

**Endgame roadmap (to reach the Cities-Skylines-scale vision):** this Canvas approach plateaus ~here. True tens-of-thousands of buildings + animation (traffic/ships/planes) + crisp street-level + economy-driven growth ⇒ a dedicated **WebGL renderer** (PixiJS 2D-iso sprite batching or 3D), commissioned/generated building art, LOD tiling, and wiring the renderer to the economic sim. A deliberate future workstream.

### ⬜ Step 4 — Agents & mandates
Executives as belief-driven decision-makers (doc 06); mandates as standing rules; the escalation gate; the "while you were away" log. The offline-agency loop.

### ⬜ Step 5 — Multiple industries + assets + failure
Round out industries, add real estate / asset classes, gradual decline → bankruptcy states.

### ⬜ Step 6 — Persistence + the always-on server (`server` + `shared`)
Postgres state, the tick worker that runs 24/7, save/resume, REST + WebSocket. The world starts running whether or not you're connected. (Doc 11.)

### ⬜ Step 7 — AI competitors + news
Tiered AI-owned companies acting independently; emergent news/events.

### ⬜ Step 8 — Multiplayer
Shared economy, agent-to-agent async deals, communication, the PvP surface. (Docs 07–08.)

### ⬜ Step 9+ — Depth, the map, social, scale
Spatial map (doc 15), live meetings, sharding, Steam packaging.

## Where to run things

| Command (from repo root) | What it does |
|--------------------------|--------------|
| `npm run sim` | Run the engine headless in the terminal (monthly report) |
| `npm run dev` | **Start the web app** → open the printed `localhost` URL to see the game |
| `npm run typecheck` | Type-check the engine/server/shared packages |
