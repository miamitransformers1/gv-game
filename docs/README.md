# Business Life Simulator — Design Documentation

A persistent, multiplayer simulation of a person's financial and business life. You start with almost nothing and, over decades of game time, build wealth across companies, real estate, markets, and assets — by deciding **where to put your money** and **whom to trust to act for you** while you're offline.

This folder is the complete design, written **before any code**, as the master prompt requires. It incorporates the design decisions made during the review sessions (see `01-vision-and-gdd.md` → "Locked Decisions").

> **Status:** Design phase. No code is to be written until this design is reviewed and approved.

---

## How to read this

Start at the top and read down — each doc builds on the last.

| # | Document | Covers (master-prompt deliverables) |
|---|----------|-------------------------------------|
| 01 | [Vision & Game Design Document](01-vision-and-gdd.md) | 1. Complete GDD |
| 02 | [Core Gameplay Loop & Time Model](02-core-loop-and-time.md) | 2. Core Gameplay Loop |
| 03 | [Economic Simulation](03-economic-simulation.md) | 3. Economic Simulation Design |
| 04 | [Businesses & Industries](04-businesses-and-industries.md) | 4. Business Management Design |
| 05 | [Holding Company & Asset Ownership](05-holdings-and-assets.md) | 5. Holding Company Architecture · 6. Asset Ownership |
| 06 | [Agents, Employees & the Mandate System](06-agents-and-mandates.md) | 10. Employee System (+ the mandate engine) |
| 07 | [AI Competitors](07-ai-competitors.md) | 7. AI Competitor System |
| 08 | [Multiplayer, Communication & Reputation](08-multiplayer-and-reputation.md) | 11. Reputation System (+ multiplayer layer) |
| 09 | [News, Events & Uncertainty](09-news-events-uncertainty.md) | 8. News Generation · 9. Event System (+ info imperfection, failure) |
| 10 | [User Interface](10-user-interface.md) | UI design |
| 11 | [Technical Architecture & Database Schema](11-architecture-and-schema.md) | 12. DB Schema · 13. Tech Stack · 16. Technical Architecture |
| 12 | [MVP Scope & Scaling Roadmap](12-mvp-and-roadmap.md) | 14. MVP Scope · 15. Scaling Roadmap |
| 13 | [Risk, Balancing & Monetization](13-risk-balancing-monetization.md) | 17. Risk Analysis · 18. Balancing · 19. Monetization |
| 14 | [Step-by-Step Development Plan](14-development-plan.md) | 20. Development Plan |
| 15 | [Geography, Land & the Map](15-geography-and-land.md) | Spatial economy (Phase 2 depth) |

---

## The game in one paragraph

You are a person, not a company. You start at 18 with $5,000 and no assets, reputation, connections, or experience. The economy runs **in real wall-clock time on a server, whether or not you're logged in** (1 real day ≈ 1 game month). You build a business empire by allocating capital and by hiring **flawed AI executives** whom you instruct via **mandates** — they run and defend your businesses while you're away, transacting autonomously with **other real players** in a shared economy. You can't be everywhere, you never have perfect information, and ruin is always a slow-motion consequence of your own leverage. It's meant to feel like your life: something you carry with you and worry about between sessions.
