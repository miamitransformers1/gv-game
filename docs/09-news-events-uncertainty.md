# 09 — News, Events, Uncertainty & Failure

This document covers four tightly-linked systems: **news** (how the world communicates), **events** (what happens), **information imperfection** (why you can never be sure), and **failure** (how it can all end).

## News system

- **No real historical events.** The news is **fictional but realistic**, generated from the simulation.
- **News communicates what is happening — it does not randomly reward or punish.** Whenever possible, events **emerge from the simulation state** and the news *reports* them, rather than being scripted shocks dropped on the player.

Example headline categories:
- Global Shipping Crisis · Regional Banking Panic · AI Productivity Revolution · Housing Boom · Energy Shortage · Commodity Collapse · Trade Restrictions · Labor Shortage · Financial Bubble

### Hybrid generation model (the practical design)
Pure emergent narrative reads as noise; pure scripting feels canned. So:
1. The **simulation produces conditions** — e.g. commodity oversupply, tightening credit, a sector bubble inflating.
2. An **authored template layer** turns those conditions into readable, human news with a headline, body, and — crucially — **implied decisions.**

So the news is *grounded in real simulation state* but *legible* to the player.

## Events should create decisions, not deltas

The design's central rule for events. Compare:

> **Bad:** "Market Crash. You lose 20%." *(a delta done to the player)*
>
> **Good:** "Market Crash." → **Options:** Hold positions · Raise cash · Buy distressed assets · Sell risky investments · Acquire struggling competitors. *(a decision presented to the player)*

Every event should ask "what do you do?" — the same crash is a catastrophe for the over-leveraged and the opportunity of a decade for the player sitting on cash. **The event is neutral; your situation and choices determine the outcome.**

Events span all systems: macro (crashes, booms, rate shocks), industry cycles, company-level (a key customer leaves, a factory fire), employee (resignation, poaching, fraud, misconduct, labor dispute), and competitor moves.

## Information imperfection (a core mechanic)

**The player should never know everything.**

- Information is incomplete.
- Analysts can be wrong.
- Forecasts can fail.
- Experts disagree.

This uncertainty is **a core mechanic, not a flaw.** Implementation principles so it reads as *realism* and not *unfair RNG*:

- Forecasts are shown with **confidence/ranges**, never as facts ("analysts expect 6–11% growth, low confidence").
- Multiple analysts can **disagree**, and the player learns whose calls have been reliable.
- The game **tracks forecast accuracy over time** and surfaces it, so a skilled player can calibrate *whom to trust* — turning uncertainty into a learnable skill rather than a coin flip.
- Hidden information (a target company's true health, an exec's hidden traits) is revealed gradually through due diligence, time, and events.

The intended feeling: *good judgment pays off over the long run, even though any single outcome is uncertain.*

## Market cycles (recap)

Industries move through cycles (detailed in [03 — Economy](03-economic-simulation.md)). Recognizing where a sector sits — and resisting the obvious-but-late move — is a key skill. The hot sector everyone's piling into may be near its top.

## Failure must be possible — and meaningful

Possible failure modes:
- Bankruptcy · insolvency · debt collapse · business failure · bad acquisitions · fraud · lawsuits · market crashes

**Failure should be meaningful and success should never be guaranteed.** But, per the locked principle (see [01 → Decision 3](01-vision-and-gdd.md)):

- **Decline is a process, not an event** — you see it coming over many check-ins and can fight it.
- **Leverage is what removes your reaction time.** A conservative player survives almost any single shock; an over-leveraged one can be wiped quickly. Failure is therefore (almost always) a **consequence of the player's own allocation choices**, which is what makes it fair *and* instructive.

Failure isn't necessarily game-over: you can lose a company, recover from a near-bankruptcy, rebuild. These near-death experiences are the game's best stories.

## Emergent storytelling (the payoff)

Everything above exists to make the game **generate stories organically**:

> "I started a landscaping company." · "I expanded into construction." · "I bought real estate during a crash." · "My CFO committed fraud." · "I nearly went bankrupt." · "I acquired three competitors." · "I eventually built the largest holding company in the economy."

If the systems are doing their job, players narrate their playthroughs in sentences like these without prompting.

---

Next: how all of this is presented — see [10 — User Interface](10-user-interface.md).
