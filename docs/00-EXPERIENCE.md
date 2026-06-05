# 00 — THE EXPERIENCE (north star)

> **This document overrides everything.** It is the approved vision of what the
> game *feels* like. Every feature, screen, and system must be checked against
> it. Earlier docs (01–15) hold useful detail but are subordinate to this — and
> anything in them that contradicts this is wrong.
>
> Approved by Gabriel, 2026-06-04 ("That is just perfect.").

## What this game is — and is NOT

- It is a **persistent online business *world*** — not a company-management game, not a clicker, not an idle game, not a stock simulator, not a city builder.
- **The player is a PERSON in a living economy**, not a company. A company is just *one asset* a person may control — alongside real estate, shares, funds, partnerships, land, factories, warehouses.
- The world exists **independently of the player** — full of people, companies, investors, opportunities, properties, contracts, and markets. It is never an empty stage waiting for clicks.
- The engine is **industry-agnostic.** Industries are data; the same systems serve transformers, construction, software, real estate, logistics, retail, banks, funds, law, mining, airlines, shipping, etc.

## The core loop

```
   WORLD  →  OPPORTUNITY  →  DECISION  →  EXECUTION  →  OUTCOME  →  NEW OPPORTUNITY
```

NOT: `Company → Hire Employee → Wait → Contract`.

The player wakes up thinking **"how do I make money?"** — never "I need an operations manager." Opportunity comes first; companies, employees, and capacity are acquired *later, in service of deals.*

## The design test (apply to every feature)

> Does this make the player **explore opportunities, evaluate risk, read people, make decisions, pursue deals, and compete with others** inside a living economy?
>
> If it instead makes them **stare at statistics on their own company's dashboard**, it is wrong.

We build **systems that generate stories**, e.g.: *"I backed a stranger and got wiped." · "I bought a warehouse before land prices jumped." · "I lost the deal to a lower bid." · "I hired a salesperson who turned out to be terrible." · "I acquired a competitor." · "I went bankrupt."*

---

## The first 30 minutes (the approved walkthrough)

**0:00 — A nobody in a city that doesn't care.** You open not a company, but a *living city.* A world feed scrolls with other people's deals — *"Meridian acquired Dockside Freight," "Eastside land up 4%," "Karver Holdings raising a fund," "City posts $2.1M repaving contract."* Your profile is thin: **$5,000, no reputation, no holdings, no connections.** You are one of thousands. The world was here first.

**0:02 — "How do I make money?"** Not "what company do I start." You scan a world of *different* opportunities, none a single track: a struggling courier company for sale (~$40k, out of reach), a city contract (too big), a cheap warehouse near an announced port expansion, another player seeking capital partners on a flip, a small freight job you could actually broker. You feel the gap between ambition and your wallet. That gap is the game.

**0:06 — Evaluating under bad information and a clock.** You chase the small job because it fits — but you don't own trucks, so the real decision forms: *broker* it (low risk, small cut) or *commit* to it (more margin, real exposure). You poke around, find idle capacity, and notice **you're not the only one looking** — hesitate and you lose it.

**0:12 — The fork: play it safe, or back yourself.** Take the near-certain $800 broker cut and build credibility — *or* put your whole $5k into a stranger's flip for real upside and a connection, risking everything on someone you can't fully verify. You can't do both; you don't have full information on either. Reading people and risk with limited chips *is* the fantasy.

**0:18 — The world moves without you.** While your move plays out (it takes days, not instants), the feed lives: *"City contract → Apex Builders." "Dana closed their flip, +$60k."* That stings — you weren't in it. A story just wrote itself. Meanwhile, *because* you noticed the port news, an undervalued storage lot appears — a connection most players miss.

**0:24 — Your first move as an owner.** Your small job pays (with a hiccup that nudges your reputation). Now you can't buy the lot alone — so you **make a deal**: pitch an investor, negotiate a stake, race a competitor who might spot it too. A "company" begins to exist here *only because a deal needed a vehicle* — never the other way around.

**0:30 — You have an identity.** You haven't "managed" anything. You've **read a living economy, judged people and risk, lost one opportunity, won a small one, and talked your way toward a bigger one.** You're forming an angle — the property-spotter, the dealmaker, the funder of other players. The stories are already piling up.

---

## What the experience demands we build (in this order)

Each slice must deliver a *feeling*, not a system.

1. **The world you enter** — a living feed of *other actors'* activity + a thin "you as a person" (cash, no holdings). Feeling: *"everyone is ahead of me; the world runs without me."*
2. **Opportunities, diverse and visible** — a surface of genuinely different ways to make money (broker, flip, partner, invest, buy an asset, pursue a contract). Feeling: *"how do I make money?"*
3. **The decision under uncertainty** — incomplete info, a clock, and visible competitors on the same opportunity. Feeling: *"what's the best move?"*
4. **Execution over time + outcome** — moves resolve over days, with real uncertainty, producing a story. Feeling: anticipation, then consequence.
5. **The world acting without you** — other actors close deals, take what you passed on, move prices. Feeling: *alive, competitive.*
6. **Assets & companies as a portfolio** — what you own accumulates; a company emerges from a deal as one holding among many. Feeling: *person with a growing portfolio,* not a company dashboard.

Everything else (employees, M&A, funds, multiplayer, the city emerging from activity) hangs off this spine — and only after each prior feeling is real.

---

## PRESENTATION: the CITY is the primary screen (the windshield)

> Added 2026-06-04. The economy is the **engine**; the city is the **windshield**. The default experience is a **living city**, not a dashboard. Dashboards still exist but are **secondary tools** summoned on demand.

**On login you see a living metropolis**, not stats — downtown skyline, districts, industrial belt, port, airport, suburbs, highways with movement. A minimal HUD (cash, date, notifications) floats over it. The world fills the screen and is busy with *other people's* activity.

**Buildings ARE companies.** The city renders real engine data: a building = a company/asset; its **size/height = the company's scale**; it **grows as the company grows**. Clicking a building opens that company's real card. The city is the spatial index to the economy.

**The city reflects the economy continuously:** construction sites = active projects (finish into buildings over game-days); district densification + warmer land-value overlay = a sector booming; thickening truck traffic to the port = logistics throughput; dark / "For Lease" towers + stalled cranes = companies in trouble (acquisition targets); signage changing on a building = an acquisition just happened.

**Navigation = three altitudes:** Region (macro, satellite-like, with toggleable overlays: Land Value / Activity / For Sale / My Holdings) → District (buildings, signage, markers) → Street (a single HQ up close). Pan/zoom + search + filters.

**Opportunities are DISCOVERED in the world, not read from a list.** Toggle Opportunities (or roam) and markers light up: a client building posting a contract, a company "For Sale," a parcel for sale, a player seeking partners. Curiosity pulls the player in ("why are there cranes there? why is that factory dark?").

**Interaction loop:** see a building → click → a **card slides in** (company/owner/industry/reputation + actions: Investigate / Contact / Bid / Make offer / Invest / Acquire) → act → back to the living world. The dashboard is this contextual card, plus a "My Portfolio/Office" view opened on demand for detailed numbers. Your own holdings glow in the city.

**Visual goal:** a LARGE metropolitan environment (not a tiny board-game map) — skylines, business districts, industrial parks, ports, airports, warehouses, suburbs, commercial corridors, highways; feels like thousands of businesses operate there.

**Guardrails:** NOT a city builder (no placing roads), NOT a clicker, do NOT abandon the economy engine. The economy DRIVES the city; the city COMMUNICATES the economy. First reaction on login must be "this feels like a living world," not "a dashboard."

**Staged build (feeling-first):** (1) city = front door, every engine company placed as a clickable building, minimal HUD; (2) click→company card→basic actions; (3) city reflects state (size=scale, opportunity/for-sale/holdings markers, overlays); (4) city changes over time (construction sites finishing, signage on acquisitions, districts densify); (5) polish/animation/scale → eventually a WebGL renderer for the lush end-state. Procedural Canvas gets us far but the end-state likely needs WebGL (a deliberate later workstream).
