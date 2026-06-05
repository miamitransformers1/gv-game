# 15 — Geography, Land & the Map

A spatial layer that makes the economy something you can **see and contest on a shared board.** Land becomes a located asset, location drives value and business performance, and you can watch where other players (and AI) are building — competitive intelligence that turns abstract rivalry into something physical and anxious.

> **Phasing:** This is **depth, not foundation.** Basic (non-spatial) real estate ships in the MVP; the rich spatial map lands in **Phase 2**, once the core loop is proven. See [12 — Roadmap](12-mvp-and-roadmap.md).

## The map model (abstracted, not a literal city sim)

A full city simulation (traffic, zoning law, every building) is a game unto itself and would consume the project. We **abstract to zones and parcels** — a readable board, not SimCity. Hierarchy:

```
   REGION  (a metro / city — the play space)
     └── DISTRICT / ZONE  (neighborhoods with a character)
            └── PARCEL  (the ownable, buildable unit)
```

- **Scope (provisional): one metro region first**, expandable to multiple cities / a country later. Going country-scale immediately spreads players too thin to ever feel each other on the map — and feeling each other is the point.
- Each **zone** has: a type (residential / commercial / industrial / mixed / undeveloped), demand drivers, infrastructure level, population, desirability, and a current development level + cycle phase.
- Each **parcel** has: owner, zone, current development (vacant / building / operating), and a value derived from its surroundings.

## Land as a concrete asset class

Buy and sell parcels. Then **hold** (speculate), **develop** (build a company or property on it), or **flip**. Parcel value is driven by:

- Location and the zone's demand
- Surrounding development (neighbors lift or crowd you)
- Infrastructure and access
- Scarcity of comparable land
- Where the district sits in its **market cycle** (see [03](03-economic-simulation.md), [09](09-news-events-uncertainty.md))

Real-estate cycles become **spatial**: a district booms → overbuilds → corrects → recovers. Reading *which neighborhoods are near their top* is a core skill — and resisting the obvious-but-late buy.

## Location matters for *every* business

Location is not just a real-estate concern; it modifies the universal company model ([04](04-businesses-and-industries.md)):

| Business | Location effect |
|----------|-----------------|
| Manufacturing | Near ports / rail / cheap industrial land → lower logistics & input costs |
| Retail | Near population / foot traffic → higher demand |
| Warehouse / logistics | Near transport hubs → serves more customers |
| Software / finance | Near talent clusters → easier, cheaper hiring |

Placement becomes part of the capital-allocation decision: the same company performs differently depending on *where* you build it.

### Agglomeration
Businesses cluster. Complementary firms together → a **hub** forms (industrial zone, tech district) that lifts everyone in it. Direct competitors stacked together → they split demand. Hubs emerge organically from player and AI choices, creating valuable (and contested) districts.

## Visibility & intelligence — the multiplayer hook

This is where the map earns its place. The rule:

> **Physical development is public. Ownership and intent can be hidden.**

- Anyone can **see** a building going up, a district densifying, a parcel cleared for construction.
- But you may **not** see *who* owns it or *what they're planning* — players can buy through shell entities, assemble quietly, and bluff. (Information imperfection, applied to space.)

The gameplay this creates:
- **Watch a rival assemble parcels** and try to guess their plan before they finish.
- **Race** for a hot location before a competitor locks it up.
- **Front-run development** — buy the land *next to* where a rival is clearly building, and capture the value their project creates.
- **Block** — grab the one parcel a competitor needs to complete an assembly (the holdout), and name your price.
- **Development cascades** — your project raises neighbors' values; own the surrounding land first and you capture the upside you created.

## New strategies the map unlocks

- **Land speculator** — buy cheap periphery, sell when development arrives.
- **Assembler / developer** — buy adjacent parcels to enable big projects (and navigate holdouts).
- **Location arbitrageur** — exploit mispriced parcels and front-run development.
- **Blocker** — use key parcels to extract value from rivals.

These deepen the doc's existing "Real Estate Developer" path from a label into a genuine discipline, and give every other path a spatial dimension.

## Tiering & technical fit

- The map's detail **aligns with the simulation tiers** ([07](07-ai-competitors.md)): zones near the player are fully detailed; distant zones are abstracted and statistically maintained.
- The **land registry is server-authoritative** — ownership and transactions are sources of truth on the server, same as everything else ([11](11-architecture-and-schema.md)).
- Shared map = all players see the same geography and each other's *visible* developments; hidden ownership is enforced server-side.

## Expansion model — how "expand later" actually works

**Governing principle: geography scales with *population*, never ahead of it.** The point of starting with one metro is density — players contesting a shared board. If land opens faster than players arrive, boards feel empty and the multiplayer tension dies. So expansion *lags* the player base.

1. **Country scale = a network of dense metros, not one giant flat map.** A world is a **graph of regions** (metro → adjacent metros → a country) connected by **trade links with friction** (logistics cost, distance). Each region stays its own dense, contestable local market; commerce flows between them at a cost. This mirrors real economies and adds gameplay: regional arbitrage, cross-city empires, logistics businesses that profit from connecting regions.

2. **New regions open as the economy grows into them.** Reuses the existing **population-growth** macro variable ([03](03-economic-simulation.md)): when the current map fills up (player count / land scarcity crosses a threshold), the world opens an **adjacent region** as cheap, undeveloped **frontier**. Early movers can grab cheap land before development arrives (the speculation strategy in action). It's framed as a **world event** ([09](09-news-events-uncertainty.md)) — *"Population boom opens Northgate" / "a new city, Riverton, is developing"* — so expansion is *content* (news + a rush-or-consolidate decision), not just capacity.

3. **New regions are the on-ramp for newcomers.** Instead of fighting veterans for saturated core land, new players establish in the cheap up-and-coming region. This is a partial answer to the "snowballing leaders make the world hopeless for newcomers" risk ([13](13-risk-balancing-monetization.md)).

4. **Region-expansion vs. sharding — two composed levers.** *Expansion* grows geography **within** a world to hold more players densely. *Sharding* ([11](11-architecture-and-schema.md), [12](12-mvp-and-roadmap.md)) spins up **parallel** worlds when one hits a performance ceiling. Path: grow a world region-by-region to a comfortable cap, then route new players to a fresh world that again starts as a single metro.

5. **Safe to defer technically — "build region-aware, populate one."** The schema already nests `regions → zones → parcels` under a `world`; we ship that hierarchy but populate a single region. Adding a region later is **data, not a rewrite** (seed rows + optional trade links). The **tiered simulation already handles multi-region** (home metro = Tier 1, a distant city with one asset = Tier 2, untouched cities = Tier 3 aggregates). Cheap insurance that makes "expand later" a content drop, not an engineering project.

## Honest flags

- **Scope is the main risk.** Hold the line on "abstracted zones/parcels," not a high-fidelity city. Every step toward realism here multiplies cost.
- **Never expand ahead of population** — opening land faster than players arrive dilutes density and kills the multiplayer tension. Expansion must lag the player base.
- **Granularity (city vs country) is a real fork** — provisional answer: one metro for MVP-of-the-map, expand later.
- **Don't let it arrive too early** — it's Phase 2 depth. The core loop must work first.

---

See also: [05 — Holdings & Assets](05-holdings-and-assets.md) (land as an asset class), [08 — Multiplayer](08-multiplayer-and-reputation.md) (spatial competitive intelligence), and [11 — Schema](11-architecture-and-schema.md) (regions / zones / parcels tables).
