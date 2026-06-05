# 01 — Vision & Game Design Document

## Core vision

Business Life Simulator is **not** a tycoon game, an idle clicker, a spreadsheet simulator, or a single-company manager. It is a **simulation of a person's financial and business life** over decades.

You start as an individual with almost nothing and attempt to build wealth, influence, businesses, investments, and assets. You are free to pursue any path. The economy evolves around you. Competitors act independently. Markets change. Industries rise and fall. Businesses fail. Opportunities emerge. You must constantly make decisions under uncertainty.

**The primary skill is capital allocation** — deciding where to put your resources when there is rarely an obvious right answer. A second, co-equal skill emerged in design: **managing the people you delegate to** — because you can't be everywhere, you act through imperfect agents.

## The player

You start as an individual. Example starting conditions:

- Age: 18
- Cash: $5,000
- No assets, no businesses, no reputation, no connections, no experience

You are **building a life**, not simply managing a company.

## The fantasy

Three feelings define a successful session:

1. **"What did I miss?"** — You open the app after hours away and the world has moved without you. Deals were struck, a rival made a move, the economy shifted. (This is the *Rust* hook — the world is alive whether you watch it or not.)
2. **"I can't be everywhere."** — You run an empire through people you trust but can't fully control. The skill is choosing them and instructing them well.
3. **"There's rarely an obvious answer."** — Every meaningful decision is a genuine trade-off under incomplete information.

## Design pillars

- **Capital allocation is the core skill.** Where you put money matters more than any single tactic.
- **Complete economic freedom.** No artificial restrictions. You may simultaneously own businesses, real estate, stocks, startups, factories, warehouses, bonds, commodities, and operate across industries.
- **The holding-company structure scales** naturally from solo entrepreneur to billionaire conglomerate builder.
- **Multiple viable paths.** Entrepreneur, investor, real estate developer, corporate operator, private-equity builder, conglomerate owner, trader, hybrid — no single dominant strategy.
- **No guaranteed outcomes.** Never show "+20% guaranteed." Show expected outcomes, risk assessments, forecasts, and probabilities. The future stays uncertain.
- **A living, interconnected economy** that continuously evolves and feels alive.
- **Emergent news and events** — fictional, generated from the simulation, that create *decisions* rather than randomly rewarding or punishing the player.
- **Independent AI competitors** that hire, expand, acquire, take loans, invest, and fail on their own.
- **Information is always imperfect.** Analysts can be wrong; forecasts can fail; experts disagree. Uncertainty is a core mechanic, not a bug.
- **Failure must be possible and meaningful.** Bankruptcy, insolvency, debt collapse, fraud, lawsuits, and crashes are all real outcomes.
- **The simulation should generate stories** — "I bought real estate during a crash," "my CFO committed fraud," "I nearly went bankrupt," "I built the largest holding company in the economy."

---

## Locked design decisions (from review sessions)

These were decided collaboratively during design review and override the original prompt where they differ.

### 1. Persistent, real-time, server-side world *(the core hook)*
The reference point is **Rust**: the world keeps running while you're offline, so the game "becomes like your life." The simulation runs on a server 24/7, advancing the economy, your businesses, and competitors whether or not you're logged in. You open the app to discover what happened while you were away.

### 2. Time model *(provisional): 1 real day ≈ 1 game month*
So ~1 real year ≈ 12 game years; a full ~40-year financial life is a multi-year real-world commitment — an intentional slow burn. Retunable.

### 3. "No overnight ruin" as an emergent principle, not a hard rule
- Decline is **always gradual** — ruin is a *process* (bleeding margins, rising debt, missed payroll) that telegraphs over many game-months, i.e. many real check-ins. You always see it coming and have time to react.
- **Shocks are instant** (a crash drops asset values; a customer leaves; a CFO commits fraud) — but a shock alone doesn't destroy you.
- **Leverage is the dial that converts a shock into ruin.** Conservative, low-debt players ride out shocks with months to react. Over-leveraged players can be margin-called and wiped fast — because they traded away their reaction time. This makes capital allocation tangible and is the game's central cautionary lesson.

### 4. Multiplayer (PvP) is core
Real human players share one living economy and compete for deals, companies, and talent. The "other people are coming for you" anxiety is central to the fun. (Likely to *prove* the loop against AI first, but multiplayer is the destination, not optional.)

### 5. AI executives as your offline agency *(second core pillar)*
Your company is staffed by AI agents (CFO, COO, etc.) who run **and defend** the business while you're offline. **Pay more → better decisions**, but they can always make bad calls. This adds the **principal-agent problem** as a second core skill alongside capital allocation. Guardrails: agents must never be so good the game plays itself; "pay more = better" must never become pay-to-win.

### 6. "AI agent" = a *simulated* decision-maker that acts rationally inside a *subjective* worldview
An exec is defined by a worldview, beliefs about the future, the (partial) information they can see, competence (the quality of their *thinking*), and temperament (which biases how they read facts) — **not** a literal per-employee LLM (too slow and costly across a live economy). Critically: **agents never randomly "make a bad call."** They always do what they genuinely believe is right; an outcome is bad only when their beliefs diverge from reality. Bad outcomes are therefore *explainable and learnable*, not RNG. "Pay more" buys a better thinker, never a guarantee of being right. The only randomness is in the world's genuinely uncertain outcomes (seeded), never in a decision-quality dice roll. An LLM is used for *flavor only* (narrating the reasoning the model already computed).

### 7. Agent-to-agent async transactions *(the multiplayer keystone)*
Players set mandates; their execs transact autonomously with **other players' execs** while either or both humans are offline. This is what makes a persistent shared economy actually function and keeps it *trading* 24/7.

### 8. Player-to-player communication: email + scheduled live meetings
A 3-tier interaction ladder (auto-deal → async message → live meeting). Even live meetings can be delegated to your CFO. This gives reputation real teeth among real people.

### 9. Audience & tone: 18+, mature, "simulating the real world"
Any wording/language allowed. Lean into realistic ruthlessness — flawed exec personalities, gritty news, morally gray decisions. ("Any wording allowed" is tone freedom, not the absence of block/report/anti-spam infrastructure, which is still required for platform compliance and retention.) Platform lean: **PC / web / Steam**.

---

See [02 — Core Gameplay Loop](02-core-loop-and-time.md) for how a single session actually plays.
