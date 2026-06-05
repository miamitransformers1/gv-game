# 02 — Core Gameplay Loop & Time Model

## Time model

- **Wall-clock driven.** The simulation runs on a server continuously. The world advances whether or not you're logged in.
- **Rate (provisional):** **1 real day = 1 game month.** Internally the sim ticks once per game-day (so ~48 minutes of real time = 1 game day), but the *player-facing unit* is the month.
- **Consequence:** ~1 real year = 12 game years. A 40-year financial life ≈ 3+ real years — a deliberate long burn. This is the dial we will tune most during balancing.

### Why this rate works
At one game month per real day, meaningful business change (a quarter's earnings, a deal closing, a slow decline) unfolds across **multiple real check-ins**. That is what makes "no overnight ruin" both realistic and fair: you have many real-world opportunities to react before anything terminal happens.

### Catch-up after long absences
If you're away for days, the world doesn't pause — but the game **summarizes** the gap rather than dumping every tick on you (the "While You Were Away" digest, see below). Absence has consequences (missed opportunities, unmonitored exposure) but is never instantly fatal unless you left yourself over-leveraged.

---

## The core loop

The game is **not** "click to advance turns." It's a **check-in loop**: the world runs on its own; you drop in periodically to review, decide, and re-instruct.

```
        ┌──────────────────────────────────────────────┐
        │            THE WORLD RUNS (server)            │
        │   economy ticks · agents act · rivals move    │
        │      deals close · news emerges · time passes  │
        └───────────────────────┬──────────────────────┘
                                 │  you've been away
                                 ▼
        ┌──────────────────────────────────────────────┐
        │                 1. CHECK IN                   │
        │   "What happened while I was gone?"           │
        │   • net-worth delta   • what your team did    │
        │   • what needs YOUR decision  • news/economy  │
        └───────────────────────┬──────────────────────┘
                                 ▼
        ┌──────────────────────────────────────────────┐
        │                  2. DECIDE                    │
        │   resolve escalated decisions:                │
        │   buyout offers, threats, big allocations,    │
        │   hires, deals above your mandate caps        │
        └───────────────────────┬──────────────────────┘
                                 ▼
        ┌──────────────────────────────────────────────┐
        │               3. RE-INSTRUCT                  │
        │   adjust mandates, set strategy, reallocate   │
        │   capital, hire/fire, send messages, schedule │
        │   meetings — then close the app               │
        └───────────────────────┬──────────────────────┘
                                 ▼
                       (world keeps running)
```

The skill loop the player is actually learning:

> **Allocate capital → instruct the people who'll act on it → leave → return to consequences → re-allocate and re-instruct better.**

## A single check-in, on screen

You've been away ~6 real hours (~1 game week):

```
┌──────────────────────────────────────────────────────────────┐
│  GABRIEL HOLDINGS                           Mar 2031 · Week 2  │
│  Net Worth  $4.28M    ▲ $112K   (away 6h  /  +1 game week)     │
├──────────────────────────────────────────────────────────────┤
│  ⚠  2 DECISIONS WAITING                                        │
│                                                                │
│   • Hostile interest — M. Chen (player) quietly bought 8% of   │
│     your logistics co this week. Your CFO flagged it early.    │
│        [ Review ]   [ Have CFO draft a response ]              │
│                                                                │
│   • Buyout offer — Vertex Capital (player) bids $1.4M for your │
│     software startup. Above your $2M auto-decline cap, so it   │
│     came to you.                          [ Review ]           │
├──────────────────────────────────────────────────────────────┤
│  WHILE YOU WERE AWAY     — your team acted on your mandates    │
│                                                                │
│   ✓ CFO   signed a 12-mo steel supply deal w/ Apex Mfg         │
│           (player) — matched your "secure input costs" rule    │
│   ✓ Ops   declined a distribution offer — margin under your    │
│           18% floor                                            │
│   ✓ CFO   opened a B2B account with Harbor Logistics          │
│   •       Payroll, rent & debt service paid · cash $610K       │
├──────────────────────────────────────────────────────────────┤
│  ECONOMY   Rates ▲ 5.25%    Steel ▲    Credit tightening       │
│  NEWS      "Banking stress spreads to mid-size lenders"        │
└──────────────────────────────────────────────────────────────┘
```

### The four zones
1. **Header** — your holding company and your net-worth change *since you left*. The instant "what did I miss" gut-check.
2. **Decisions Waiting** — only the *escalated* items: things outside your mandates, above your caps, or hostile. This is where **you** play.
3. **While You Were Away** — your agents' autonomous actions, each tagged with the *mandate that drove it*. This makes the principal-agent relationship visible — and is where you'd catch a CFO drifting off-strategy.
4. **Economy + News** — the living world that gives the decisions context.

## Session rhythm

- **Quick check-in (1–3 min):** read the digest, clear escalations, close. The most common session.
- **Management session (10–20 min):** rebalance the portfolio, retune mandates, pursue a deal, hire an exec, negotiate.
- **Event response:** triggered by a push notification ("Your CFO flagged a hostile buyer") — you jump in to handle something time-sensitive.

The game is designed so the **quick check-in is enough to stay safe**, and deeper sessions are where you gain ground. This is how it respects a busy player's time while rewarding attention — and how a non-grinder competes with someone who plays all day (see [06 — Agents & Mandates](06-agents-and-mandates.md)).

---

Next: the world those check-ins report on — see [03 — Economic Simulation](03-economic-simulation.md).
