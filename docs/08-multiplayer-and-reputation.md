# 08 — Multiplayer, Communication & Reputation

Multiplayer is where the *Rust* feeling lives: the threat has a human face. Real players share one living economy and compete for the same deals, companies, and talent. This document covers how humans interact — and how **reputation** governs that interaction.

## The shared economy

All players inhabit **one persistent server-side economy** (or large shards of one — see [12 — Scaling](12-mvp-and-roadmap.md)). The same companies, sectors, talent pool, and assets are contested by everyone. Market moves are driven partly by real people, which makes them less predictable and more emotionally charged than any AI model could be.

## The async problem — and its keystone solution

Players rarely log in at the same time. So how do two humans ever do business? **Their executives transact on their behalf, within the mandates each set.** Player A's CFO proposes a supply deal; Player B's manager evaluates it against B's standing rules and accepts or declines — neither human need be online. This is the keystone that makes a persistent shared economy actually *function*, and it keeps the world *trading* 24/7, not merely drifting.

## The 3-tier interaction ladder

Human involvement scales with the stakes:

```
   TIER 1 — AGENTS AUTO-DEAL
   Routine / small B2B. Async. No human needed.
   (supply contracts, small purchases, standing relationships)
            │  bigger / needs sign-off
            ▼
   TIER 2 — ASYNC MESSAGES & PROPOSALS
   Email-style threads + structured deal proposals.
   For deals a human must bless, but no live talk needed.
            │  major move
            ▼
   TIER 3 — LIVE SCHEDULED MEETINGS
   Two owners talk in real time: mergers, buyouts,
   alliances, defusing a hostile situation.
```

### Communication layer
- **Email / inbox:** message any company; send structured proposals (deal terms the engine understands) plus free-text.
- **Scheduled meetings:** propose a real-world time for both owners to talk live.
- **Delegation of meetings:** if you can't attend, **send your CFO with a mandate** ("close this, walk above $X"). Even synchronous negotiation has an agent fallback — preserving the "respects your time" promise and reinforcing the delegation pillar. You can run the whole empire by proxy.

Example inbox item (the hostile buyer from the check-in screen reaching out):

```
┌─ INBOX ────────────────────────────────────────────────┐
│ ✉  M. Chen — Meridian Logistics              2h ago     │
│    "Let's talk about your logistics arm before this     │
│     gets expensive for both of us. Meeting?"            │
│                                                         │
│     [ Accept: Thu 8pm ]   [ Propose another time ]      │
│     [ Send my CFO instead ]   [ Decline ]               │
└─────────────────────────────────────────────────────────┘
```

## What players can do to each other (the PvP surface)

Clean economic competition, not griefing:
- **Hostile acquisition** — accumulate shares of a player's public company, attempt a takeover.
- **Talent poaching** — hire away a rival's key executives, gutting a company's competence.
- **Price wars** — undercut in a shared market, squeezing margins for both.
- **Competing bids** — outbid rivals for assets, companies, and deals.
- **Alliances & partnerships** — supply agreements, joint ventures, financing.
- **Negotiation & persuasion** — and, yes, bluffing and betrayal.

Because attacks unfold over time (accumulating a stake, arranging financing) and **telegraph** (you see your stock being bought), your execs can respond and you have real check-ins to react — consistent with "no overnight ruin." A coordinated human attack is dangerous, but not instant death unless you left yourself exposed.

## Reputation — the system that governs all of this

Reputation stops being a stat and becomes your **standing among real people**. It affects:

- **Hiring** — top talent won't join a known fraudster.
- **Customer acquisition** — reputation drives demand.
- **Partnerships** — who will deal with you at all.
- **Financing costs** — lenders price your trustworthiness.
- **Investor confidence** — affects your valuation and ability to raise.

**Good decisions build reputation; bad decisions damage it.** In multiplayer specifically: honor a handshake and people deal with you on better terms forever; sign a deal and betray a partner and word gets around — future counterparties demand collateral, charge more, or refuse. Reputation is the natural check on manipulation: the design goal is that betrayal is *possible* (great drama) but *costly* (so the world doesn't become pure scams).

## Honest risk flags

- **Open messaging is a moderation surface** — spam, scams, harassment. Required infrastructure (independent of the 18+ "any wording" tone allowance): **block / mute / report + rate limits + structured-proposal scam protection.** This is for platform compliance and *retention* (toxic chat churns players), not prudishness.
- **Manipulation is desirable but must feel like being *outplayed*, not *griefed*.** Reputation, exec competence (sniffs bad deals), and mandate caps (limit how badly a sloppy delegation can hurt you) are the guardrails.

---

Next: how the world tells you what's happening, and why you can never be sure — see [09 — News, Events & Uncertainty](09-news-events-uncertainty.md).
