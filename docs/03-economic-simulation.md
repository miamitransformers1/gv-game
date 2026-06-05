# 03 — Economic Simulation

The economy is the stage everything else plays on. It must **continuously evolve, feel alive, and stay uncertain** — without becoming an unstable mess of everything-affects-everything.

## Macro variables

The simulation tracks a set of interacting macro variables:

| Variable | Drives |
|----------|--------|
| Interest rate | Cost of debt, real-estate values, financing decisions |
| Inflation | Costs, pricing, real returns, wage pressure |
| Consumer confidence | Retail/consumer demand |
| Unemployment | Wage costs, hiring ease, consumer spending |
| Credit availability | How easily anyone (you, rivals, AI) can borrow |
| Commodity prices | Input costs for manufacturing, energy, construction |
| Housing demand | Real-estate cash flow and values |
| Population growth | Long-run demand baseline |
| Productivity | Long-run output/margins |
| Technological progress | Disruption, sector booms/obsolescence |
| Energy prices | Cross-sector cost pressure |
| Global trade conditions | Supply-chain risk, import/export sectors |
| Business confidence | Investment and expansion appetite |

## Design principle: damped, bounded, deliberate coupling

A naïve "every variable affects every other variable" model **oscillates or explodes**. Instead:

- Each variable has a **bounded range** and a **mean-reversion tendency** (it drifts back toward a long-run normal unless pushed).
- Couplings are **explicit and directional**, not universal. E.g. *interest rate ↑ → housing demand ↓ → real-estate values ↓*; *energy price ↑ → manufacturing margin ↓*. We hand-author the dependency graph rather than wiring everything together.
- Couplings are **damped** (a change propagates partially and with lag), so the system has momentum and inertia like a real economy, instead of snapping.
- A small amount of **stochastic noise** keeps it from settling into a dead equilibrium.

Think of it as a handful of coupled spring-damper systems with noise, not a chaotic web.

## Market cycles

On top of the macro variables, **industries run their own cycles** at different phases and speeds, so the economy never feels uniform. Canonical four-phase cycle:

```
   Innovation/Growth  →  Boom  →  Bubble/Oversupply  →  Correction  →  (Recovery)
```

Examples from the design doc:
- **Technology:** Innovation → Boom → Bubble → Correction
- **Real Estate:** Expansion → Overbuilding → Crash → Recovery
- **Manufacturing:** Capacity growth → Oversupply → Margin compression → Recovery

Different industries sit in different phases at any given time, so capital allocation is partly **reading where each sector is in its cycle** — and recognizing that the obvious hot sector may be near its top. *Players should learn to recognize cycles.*

## How the player experiences it

The player never sees raw equations. They see:
- A **dashboard** of headline indicators with trend arrows (rates, inflation, a sector heat map).
- **Analyst forecasts and reports** — which are *fallible* (see [09 — Information Imperfection](09-news-events-uncertainty.md)).
- **News** that narrates what the simulation is doing (see [09](09-news-events-uncertainty.md)).

The economy's job is to make sure **no allocation is permanently safe and no sector is permanently hot** — so the capital-allocation decision never goes stale.

## Determinism & reproducibility (technical note)

The simulation must use **seeded RNG** so a given world is reproducible. This matters for: debugging, fairness in multiplayer (no hidden re-rolls), and reliable save/load. The world's state is authoritative on the server; clients never roll their own outcomes. See [11 — Architecture](11-architecture-and-schema.md).

---

Next: the entities that live in this economy — see [04 — Businesses & Industries](04-businesses-and-industries.md).
