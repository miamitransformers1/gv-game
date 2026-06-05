# 07 — AI Competitors

Every business in the world has an owner. The ones that aren't player-owned are **AI competitors**, and they must feel like real, independent actors — not scenery.

## What AI competitors do

Independently, without player involvement, AI-owned companies:

- Hire employees and executives
- Expand and open new locations / capacity
- Acquire other businesses (including, potentially, yours)
- Take loans and raise financing
- Invest in R&D
- Enter and exit industries
- Go bankrupt
- Change strategies

**The economy continues evolving whether or not the player is involved.** A player who does nothing should still log in to a meaningfully different world.

## The critical technical decision: tiered simulation

Simulating hundreds or thousands of AI companies at full financial fidelity every tick is **the #1 performance and balancing bottleneck** in the entire project. Naïvely, it's O(n) full company simulations per tick — unaffordable at scale and impossible to debug.

**Solution: three tiers of simulation fidelity.**

```
   TIER 1 — FULL FIDELITY        (a few dozen)
   Companies the player owns, competes with directly,
   or is negotiating with. Full per-period financial
   model, full employee/exec simulation, full agency.

   TIER 2 — REDUCED               (hundreds)
   Companies in sectors/regions near the player.
   Simplified financials (aggregate revenue/cost/health),
   coarse strategic behavior. Promoted to Tier 1 on contact.

   TIER 3 — ABSTRACT / STATISTICAL   (the rest of the economy)
   Not simulated individually. Represented as sector-level
   aggregates (total capacity, average margin, churn rates).
   Individual firms are spawned/retired statistically to keep
   the sector's numbers realistic.
```

Companies move **up** a tier when the player interacts with them (you can't tell the difference once you're looking) and **down** when you stop. This is a standard technique in deep simulations (Dwarf Fortress, Football Manager) and is non-negotiable for scale. See [11 — Architecture](11-architecture-and-schema.md).

## AI behavior model

AI competitors reuse the **same agent model as your executives** (see [06](06-agents-and-mandates.md)): competence, personality, hidden traits, randomness. An AI company's "owner" is an agent with:

- A **strategy archetype** (aggressive acquirer, steady operator, cautious value investor, reckless gambler, etc.).
- **Goals** (grow share, maximize cash, dominate a sector).
- A **risk appetite** that interacts with the economy and cycles.

This means AI rivals make *characterful* moves — a famously aggressive rival who over-leverages and blows up in a downturn; a patient one who buys distressed assets in a crash. These create stories and rivalries.

## AI competitors as a threat (PvE pressure, even before PvP)

AI rivals create the pressure that makes the world feel dangerous **even in single-player or off-peak hours**:
- They can move on your customers, talent, and market share.
- They can make a hostile play for a company you own.
- They can out-compete you in a sector you're invested in.

Because they act while you're offline, **your executives and mandates are your defense against them** — exactly as they are against human players. AI and human threats run through the same mechanics, which keeps the design coherent and lets us ship a compelling PvE experience first (see [12 — MVP](12-mvp-and-roadmap.md)).

---

Next: the human rivals and how reputation governs them — see [08 — Multiplayer & Reputation](08-multiplayer-and-reputation.md).
