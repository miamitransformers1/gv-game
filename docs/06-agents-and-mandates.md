# 06 — Agents, Employees & the Mandate System

This is the system that makes the whole game work. Because the world runs while you're offline and you can't be everywhere, **you act through people you instruct but can't fully control.** Choosing them and instructing them well is the second core skill, alongside capital allocation.

## Employees matter

Companies are staffed by people. Roles include:

- **Engineers / Operators** — drive output and quality
- **Salespeople** — drive revenue
- **Managers** — run day-to-day operations, absorb routine events
- **Executives (CFO, COO, etc.)** — make strategic decisions on your behalf

Employees generate situations you must respond to: resignations, talent poaching by competitors, labor disputes, outstanding performance, fraud, misconduct.

## What "AI agent" actually means (technical truth)

An executive is **not** a live LLM. It is a **simulated decision-maker** defined by:

- **Worldview / mental model** — how the exec believes the economy and their industry work. Can be biased or outdated ("rates always come back down," "this sector never crashes").
- **Beliefs about the future** — their forecasts, held with their own confidence. These can simply be wrong, because the future is genuinely uncertain.
- **Information access** — what they can see. Partial and sometimes noisy; they act on it because they can't see everything. (Information imperfection applies to *them*, not just the player.)
- **Competence** — the quality of their *thinking*: how accurately they turn available information into beliefs, how wide their information net is, how sound their judgment is under uncertainty. **This is what you pay for** — and it is *not* a guarantee of being right.
- **Personality / temperament** — aggressive, cautious, loyal, ambitious, greedy, honest, reckless… this **systematically biases how they read the same facts** (an optimist over-weights upside; a cautious exec over-weights downside).
- **Hidden traits** — qualities you can't fully observe before hiring (the résumé lies). Surface over time.

### Agents never "make a bad call" — they act rationally inside a *subjective* worldview

This is the crucial rule, and it is **not** a random error rate. An exec always does **what they genuinely believe is right**: they pick the action with the best expected outcome *according to their own beliefs and information.* A call turns out **bad when their picture of reality was wrong** — not because the game rolled a die.

```
   information (partial)  +  worldview/biases  ──▶  BELIEFS about reality & the future
                                                          │
                                                          ▼
                              choose the expected-value-maximizing action
                                          UNDER THOSE BELIEFS
                                                          │
                                                          ▼
                          reality (the simulation) resolves the outcome
                                                          │
            outcome is "bad" exactly when  beliefs  ≠  reality  (not from RNG)
```

Consequences of this model:
- **Every bad outcome is explainable after the fact** — *"Your CFO took on debt expecting rates to fall; they rose instead. The reasoning was sound; the forecast was wrong."* You can read it and **learn**, which a coin flip never allows.
- **"Pay more = better" buys a better *thinker*, not a lower error rate.** A brilliant exec still gets things wrong when the future is unknowable or their information was bad — so it never becomes "pay more = safe." (This is also the anti-pay-to-win guard.)
- **Experts genuinely disagree** (a doc pillar): two competent execs with different worldviews reach opposite conclusions from the same data — neither is "rolling badly."
- **The player is subjective too.** You can override your CFO because *you* think you're right, and be the one who's wrong. The game does not privilege your judgment.
- **Knowing how your execs *think* becomes the skill** — you learn that your aggressive COO is a genius in a boom and a liability in a bust, and you assign autonomy based on what world you think is coming.

The only randomness in the system lives in **the world's genuinely uncertain outcomes** (seeded — see [03](03-economic-simulation.md), [11](11-architecture-and-schema.md)), *never* in a "did the exec screw up?" roll. Decisions are a fast belief-vector + expected-value computation, fully deterministic given the agent's (subjective, possibly-wrong) beliefs. An **LLM is used only for flavor** — narrating the reasoning the model already computed, writing memos and meeting dialogue — never for the core decision math.

> **The 18+ frame applies here:** execs are vivid and flawed. A brilliant CFO who's a degenerate gambler. A COO who's effective and a little crooked. You hire talent *and* its flaws — that tension is the gameplay.

## Mandates — the real interface to the game

You don't micromanage companies by clicking buttons. You **write the policy your organization executes while you're gone.** A mandate is a standing rule. Examples:

- "Secure our input costs" → execs sign favorable supply contracts.
- "Never operate below an 18% margin" → ops declines low-margin deals.
- "No new debt past 2× EBITDA."
- "Auto-decline acquisition offers under $2M."
- "Hold 6 months of payroll in cash at all times."
- "Pursue aggressive expansion in software; harvest cash from manufacturing."

Mandates are the steering wheel. They are *what fills the check-in screen* — every autonomous action your team takes is traceable to a mandate.

### The trust / control / attention triangle (the core skill)

You can never fully win all three at once:

```
                  CONTROL
                 (tight mandates,
                low escalation caps)
                      /\
                     /  \
                    /    \
          ATTENTION ──────  TRUST
        (more time      (loose mandates,
         in-game)        capable execs)
```

- **Tight mandates** → execs escalate everything → you're flooded *and* you miss fast opportunities while away.
- **Loose mandates** → execs act fast and seize deals → but they can do something dumb or get exploited.
- **The sweet spot is the skill**, and it shifts as your empire grows and your execs prove (or betray) themselves.

## The escalation model (the core tuning knob)

Every potential action runs through this gate:

```
   Within a mandate AND under the size/risk threshold?
        │
        ├── YES → agent acts autonomously, logs it to "While You Were Away"
        │
        └── NO  → (large / novel / outside-mandate / hostile)
                   → escalate → wait for the player
                   → unless a trusted exec has been granted
                     a higher autonomy ceiling (then: act-with-a-flag)
```

- The player **tunes the threshold** per exec and per company.
- A **better / more-trusted exec earns a higher autonomy ceiling** — you can safely delegate more to people who've proven themselves.
- This is the dial that decides how much of the game you play *directly* vs. *through others*.

## The operator → owner progression curve

This is how the game scales without becoming a spreadsheet:

| Stage | Companies | Your role | Events you see |
|-------|-----------|-----------|----------------|
| Early | 1 | Operator — hands-on, you make most calls | Almost all of them |
| Mid | 2–5 | Player-coach — managers absorb routine, you set direction | The meaningful ones |
| Late | Many (holding co) | Allocator — execs run everything, you steer capital & strategy | Only what breaches thresholds |

**Operational detail scales *down* as you scale up.** Owning 15 companies does not mean 15 inboxes — it means you've delegated enough that only the big, strategic, or dangerous things reach you. *The fantasy is graduating from operator to allocator.*

## Why this solves the "no-lifer" problem (multiplayer fairness)

In most persistent-PvP games, whoever plays 12 hours a day wins. Here, **a busy player who hires well and writes good mandates competes with a grinder**, because their organization runs without them. We treat this as a headline feature: **the game respects your time** precisely because your company operates while you're gone. Attention is an advantage, not a requirement for survival.

## The principal-agent risk (and why it's fun)

Delegation has teeth:
- A CFO can make a reckless unilateral bet within his autonomy and lose you money.
- An exec can **commit fraud** (one of the doc's signature emergent stories) — more likely with high autonomy and the wrong hidden traits.
- A rival can **poach your best executive**, gutting a company's competence overnight.
- High pay and high autonomy can *raise* failure modes, not just lower them.

You manage this with oversight (audits, lower autonomy, replacing people), but oversight costs attention — back to the triangle. This is the human, fallible heart of the game.

---

Next: the rivals who do all of this against you — see [07 — AI Competitors](07-ai-competitors.md).
