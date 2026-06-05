# 10 — User Interface

## UI philosophy

> The player should feel **powerful, not buried in spreadsheets.**

The game has enormous depth, but the interface must prioritize **clarity and decision-making** over raw data. The UI's job is to surface *what needs your attention and judgment*, and hide the rest until asked for.

The UI should prioritize:
- Clarity
- Decision-making
- Dashboards
- News feeds
- Financial statements
- Industry reports
- Portfolio views
- Business-management screens

**Avoid overwhelming complexity.** Depth is available on demand; the default view is curated.

## Core screens

### 1. The Check-In / Home (the heartbeat)
The screen you open to most. Net-worth delta since you left · decisions waiting · what your team did while away · economy & news ticker. (Full mock in [02 — Core Loop](02-core-loop-and-time.md).) Everything funnels here; this screen *is* the game.

### 2. Holding Company / Portfolio View
The consolidated empire: net worth, total cash, total debt, leverage ratio, and a card per asset/company with health at a glance. Drill into any one for detail. (Structure in [05](05-holdings-and-assets.md).)

### 3. Company Management
For a single company: financial statements, employees & execs, mandates, operations, market position. Hands-on early game; mostly delegated late game.

### 4. Mandates / Strategy
Where you instruct your executives — the real control surface (see [06](06-agents-and-mandates.md)). Set standing rules, escalation thresholds, and per-exec autonomy. This is the steering wheel.

### 5. Markets & Economy
Macro dashboard (rates, inflation, sector heat map), public equities, commodities, bonds. Analyst forecasts shown **with confidence ranges**, never as certainties (see [09](09-news-events-uncertainty.md)).

### 6. News Feed
The living-world narration. Headlines link to the decisions they imply.

### 7. Inbox / Communications
Messages, deal proposals, and meeting requests from other players and AI owners. The 3-tier interaction ladder lives here (see [08](08-multiplayer-and-reputation.md)).

### 8. Deal / Negotiation screen
Structured deal terms + free-text, used for proposals and live meetings. Shows your exec's read on the deal if you've sent them in your place.

## Design rules

- **Decisions first, data second.** Every screen leads with "what choice does this present?" Detailed numbers are one tap deeper.
- **Everything traces to a cause.** An autonomous action always shows the mandate that drove it; a forecast always shows its confidence; a loss always shows why.
- **Scale the detail with the player.** Early game shows operational detail; late game collapses it into delegated summaries, so a 15-company empire doesn't become 15 inboxes (the operator → allocator curve, [06](06-agents-and-mandates.md)).
- **Push notifications** for genuine escalations only ("Your CFO flagged a hostile buyer"), so the game can live in your pocket without spamming you — the *Rust* "always slightly worried" feeling, done respectfully.
- **Platform:** designed for **PC / web** first (depth, screen real estate), with a notification/light-check-in companion experience that fits the persistent-world rhythm.

---

Next: how it's actually built — see [11 — Architecture & Schema](11-architecture-and-schema.md).
