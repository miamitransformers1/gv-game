# 13 — Risk Analysis, Balancing Strategy & Monetization

## Part A — Risk analysis

The honest list of what could sink this project, with mitigations.

### Design risks
| Risk | Severity | Mitigation |
|------|----------|------------|
| **The core loop isn't fun.** "Allocate + delegate + check in" might be more interesting on paper than in play. | Critical | Phase 1 exists *only* to answer this. Prototype the loop early; kill or pivot if it doesn't grip. |
| **"No dominant strategy" fails** — paths collapse into one best build, or into grey sameness. | High | Balance for *different shapes* (risk/effort/attention), not equal returns. See Part B. |
| **Agents are too good → idle clicker** (the genre the doc forbids). | High | Agents handle routine; big/novel/ambiguous → error or escalate. Tune the escalation threshold hard. |
| **Information imperfection feels like unfair RNG**, not realism. | Medium | Confidence ranges, disagreeing analysts, tracked forecast accuracy → uncertainty becomes learnable. |
| **Too complex / spreadsheet-y** → players bounce. | High | Operator→allocator curve hides detail as you scale; decisions-first UI. |

### Technical risks
| Risk | Severity | Mitigation |
|------|----------|------------|
| **Simulating many AI companies doesn't scale.** | Critical | Tiered simulation (Tier 1/2/3) is mandatory from the start. |
| **Coupled economy oscillates or explodes.** | High | Damped, bounded, hand-authored couplings + mean reversion + noise. |
| **Always-on stateful server is new territory** (vs. the team's serverless experience). | Medium | Phase 0 de-risks it before any gameplay; standard containerized worker patterns. |
| **Non-reproducible bugs in a live world.** | Medium | Seeded RNG, idempotent/resumable ticks, authoritative transactional state. |

### Multiplayer / social risks
| Risk | Severity | Mitigation |
|------|----------|------------|
| **No-lifer dominance** (grinders beat busy players). | High | The agent/mandate layer is the equalizer — your org runs without you. A headline feature. |
| **Toxicity, scams, harassment** in open comms. | High | Block/report/rate-limit + structured proposals; deferred to Phase 3/4 with the comms layer. |
| **Rich-get-richer / pay-to-win execs.** | High | Scarce, poachable talent · unobservable true quality · high autonomy raises failure modes. See Part B. |
| **Snowballing leaders make the world hopeless for newcomers.** | Medium | Cycles punish over-extension; possible seasons/wipes; matchmaking into appropriately-aged shards. |

### Business risks
| Risk | Severity | Mitigation |
|------|----------|------------|
| **Scope is enormous** for a small team. | Critical | Strict phase gates; single-player-on-real-architecture MVP; defer multiplayer. |
| **Long playthroughs (multi-year)** may not retain. | Medium | Tune the time rate; consider seasons; the check-in loop is built for low-friction daily retention. |

## Part B — Balancing strategy

### The central balancing goal: *no dominant strategy*
This is an economics problem. In an efficient market, risk-adjusted returns equalize — which makes all paths feel identically mediocre. **Do not balance for equal wealth outcomes.** Balance so each path has a **different shape**:

| Path | Return shape | Effort/attention | Failure mode |
|------|-------------|------------------|--------------|
| Operating businesses | Steady cash flow | High (management) | Slow margin decline |
| Real estate | Leveraged, slow | Low–medium | Rate shock + leverage |
| Public equities | Liquid, market-beta | Low | Drawdowns |
| Startups | Fat-tailed (mostly 0, rare 100×) | Medium | Most die |
| Trading | High variance | High (attention) | Blowups |

Add **player-state gating**: your cash, reputation, connections, and *attention budget* determine what's even available. The balancing target is **"no strategy dominates *for every player state*,"** not "all strategies yield the same number." A path that's optimal for a cash-rich, time-poor player should be wrong for a broke, hands-on beginner.

### Key balancing levers
- **Industry profiles** — risk/return/cyclicality per sector ([04](04-businesses-and-industries.md)).
- **Leverage math** — how much debt converts a shock into ruin (the core tension, [09](09-news-events-uncertainty.md)).
- **Agent competence curve** — how much paying more actually buys, and how fast diminishing returns hit (prevents pay-to-win).
- **Escalation thresholds** — how much the game plays itself vs. demands the player.
- **Time rate** — the master pacing dial (1 day ≈ 1 month, provisional).
- **Cycle amplitude/frequency** — how punishing booms and busts are.

### Method
Heavy use of **simulation/Monte-Carlo testing**: run thousands of automated playthroughs with bot strategies and check that (a) no single bot strategy dominates across player states, (b) ruin correlates with leverage not bad luck, (c) the economy stays bounded. The seeded, server-authoritative design makes this tractable.

## Part C — Monetization

The concept — a deep, long-form, persistent economic sim — fits a **premium model**, and free-to-play would actively corrupt the design's integrity (a "no guaranteed outcomes" game cannot sell guaranteed outcomes).

**Recommended:**
- **Premium one-time purchase** (PC/Steam) — pay once, play the game. Clean, aligned, no pressure on game integrity.
- **Optional cosmetic / vanity** only — company branding, holding-company customization, profile flair. Zero gameplay advantage.
- **Possible season pass / server access** if the game goes live-service with seasons/wipes — but selling *time* or *advantage* is off the table.

**Explicitly rejected:**
- Pay-to-win (buying better execs, capital, or outcomes with real money) — destroys the core fantasy and the no-dominant-strategy balance.
- Loot boxes / gacha — incompatible with a realism sim and the 18+ economic-skill framing.
- Energy/timers-to-pay — it's a persistent world, not a mobile time-gate.

The honest answer to deliverable #19 ("Monetization, *if any*"): **premium purchase, optional cosmetics, integrity first.**

---

Next: the concrete build order — see [14 — Development Plan](14-development-plan.md).
